"""Time-based sentiment aggregation, topic extraction, and evidence-backed alerts."""
from __future__ import annotations

from collections import Counter
from datetime import datetime, timezone
from typing import Any
import re

import pandas as pd

from .sentiment import MODEL_NAME

SENTIMENTS = ("positive", "neutral", "negative")


def _period_label(period: Any, group_by: str) -> str:
    timestamp = period.start_time if hasattr(period, "start_time") else pd.Timestamp(period)
    if group_by == "day":
        return timestamp.strftime("%b %d")
    if group_by == "week":
        return f"Week of {timestamp.strftime('%b %d')}"
    return timestamp.strftime("%b %Y")


def _make_topics(df: pd.DataFrame, group_by: str) -> list[dict[str, Any]]:
    if len(df) < 8 or df["review"].str.strip().replace("", pd.NA).dropna().shape[0] < 8:
        return []
    try:
        from sklearn.decomposition import NMF
        from sklearn.feature_extraction.text import TfidfVectorizer

        vectorizer = TfidfVectorizer(
            stop_words="english", ngram_range=(1, 2), max_features=650,
            min_df=1, token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z]+\b",
        )
        matrix = vectorizer.fit_transform(df["review"].astype(str).tolist())
        if matrix.shape[1] < 3:
            return []
        n_components = min(4, max(2, len(df) // 5), matrix.shape[1])
        model = NMF(n_components=n_components, init="nndsvda", random_state=42, max_iter=350)
        doc_topics = model.fit_transform(matrix)
        vocabulary = vectorizer.get_feature_names_out()
        assignments = doc_topics.argmax(axis=1)
        working = df.copy()
        working["_topic_index"] = assignments
        working["_period_sort"] = working["date"].dt.to_period({"month": "M", "week": "W", "day": "D"}[group_by]).astype(str)
        period_values = sorted(working["_period_sort"].unique())
        current_period = period_values[-1] if period_values else None
        previous_period = period_values[-2] if len(period_values) > 1 else None

        results: list[dict[str, Any]] = []
        for topic_index in range(n_components):
            topic_positions = working.index[working["_topic_index"] == topic_index].tolist()
            if not topic_positions:
                continue
            ranked_terms = model.components_[topic_index].argsort()[::-1]
            keywords = [str(vocabulary[i]) for i in ranked_terms[:5]]
            terms = " ".join(keywords).lower()
            title = _topic_title(terms, keywords)
            related = working[working["_topic_index"] == topic_index]
            sentiment_counts = Counter(related["sentiment"].tolist())
            sentiment = sentiment_counts.most_common(1)[0][0] if sentiment_counts else "neutral"
            now_count = int((related["_period_sort"] == current_period).sum()) if current_period else len(related)
            prev_count = int((related["_period_sort"] == previous_period).sum()) if previous_period else 0
            change_pct = ((now_count - prev_count) / max(prev_count, 1)) * 100 if previous_period else 0
            examples = related.sort_values("confidence", ascending=False)["review"].astype(str).drop_duplicates().head(3).tolist()
            results.append({
                "id": _slug(title),
                "title": title,
                "description": "Recurring phrases: " + ", ".join(keywords[:3]),
                "changePct": round(float(max(-100, min(999, change_pct))), 1),
                "mentions": int(len(related)),
                "keywords": keywords[:4],
                "sentiment": sentiment,
                "examples": examples,
            })
        return sorted(results, key=lambda topic: (topic["sentiment"] == "negative", topic["changePct"]), reverse=True)
    except (ValueError, ImportError):
        return []


def _topic_title(terms: str, keywords: list[str]) -> str:
    groups = [
        (("delivery", "shipping", "ship", "package", "late", "arrive", "tracking", "courier"), "Delivery issues"),
        (("battery", "charge", "power", "drain", "charging"), "Battery problems"),
        (("support", "response", "service", "help", "reply", "staff"), "Customer support"),
        (("quality", "defect", "broken", "durable", "material", "finish", "return"), "Product quality"),
        (("price", "cost", "expensive", "value", "cheap", "money"), "Value for money"),
        (("app", "software", "connect", "update", "login", "interface"), "App & connectivity"),
    ]
    for words, title in groups:
        if any(word in terms for word in words):
            return title
    return " & ".join(word.title() for word in keywords[:2]) or "Customer feedback"


def _slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-") or "topic"


def _make_alerts(df: pd.DataFrame, timeline: list[dict[str, Any]], topics: list[dict[str, Any]], group_by: str) -> list[dict[str, Any]]:
    if len(timeline) < 2:
        return []
    bucket_code = {"month": "M", "week": "W", "day": "D"}[group_by]
    buckets = df.copy()
    buckets["_bucket"] = buckets["date"].dt.to_period(bucket_code).astype(str)
    ordered = sorted(buckets["_bucket"].unique())
    changes: list[dict[str, Any]] = []
    for i in range(1, len(ordered)):
        before, after = ordered[i - 1], ordered[i]
        prev_rows, current_rows = buckets[buckets["_bucket"] == before], buckets[buckets["_bucket"] == after]
        if len(prev_rows) < 5 or len(current_rows) < 5:
            continue
        prev_negative = float((prev_rows["sentiment"] == "negative").mean() * 100)
        current_negative = float((current_rows["sentiment"] == "negative").mean() * 100)
        change_pp = round(current_negative - prev_negative, 1)
        if change_pp >= 12:
            period_timestamp = pd.Period(after, freq=bucket_code).start_time
            period_name = _period_label(pd.Period(after, freq=bucket_code), group_by)
            period_topics = ([t for t in topics if t.get("sentiment") == "negative"] or sorted(topics, key=lambda t: t.get("changePct", 0), reverse=True))[:2]
            evidence = current_rows[current_rows["sentiment"] == "negative"]["review"].astype(str).drop_duplicates().head(3).tolist()
            if not evidence:
                continue
            changes.append({
                "id": f"alert-{after}",
                "title": "Negative sentiment climbed sharply",
                "period": period_name,
                "changePp": change_pp,
                "severity": "high" if change_pp >= 20 else "medium",
                "description": f"Negative feedback rose from {prev_negative:.1f}% to {current_negative:.1f}% compared with the previous period. This is an association to investigate, not proof of a specific cause.",
                "topicIds": [t["id"] for t in period_topics],
                "evidence": evidence,
            })
    return sorted(changes, key=lambda alert: alert["changePp"], reverse=True)[:5]


def analyze_dataframe(frame: pd.DataFrame, predictions: list[dict[str, Any]], group_by: str = "month") -> dict[str, Any]:
    group_by = group_by if group_by in {"day", "week", "month"} else "month"
    df = frame.copy().reset_index(drop=True)
    df["sentiment"] = [str(p["sentiment"]) for p in predictions]
    df["confidence"] = [float(p["confidence"]) for p in predictions]
    for column in ("product", "category"):
        if column not in df:
            df[column] = "Unspecified"
        df[column] = df[column].fillna("Unspecified").astype(str).replace("", "Unspecified")
    distribution = df["sentiment"].value_counts()
    total = max(len(df), 1)
    pcts = {s: round(float(distribution.get(s, 0) / total * 100), 1) for s in SENTIMENTS}
    net = round(pcts["positive"] - pcts["negative"], 1)

    bucket_code = {"month": "M", "week": "W", "day": "D"}[group_by]
    df["_period"] = df["date"].dt.to_period(bucket_code)
    timeline: list[dict[str, Any]] = []
    for period, group in df.groupby("_period", sort=True):
        counts = group["sentiment"].value_counts()
        count = max(len(group), 1)
        timeline.append({
            "period": _period_label(period, group_by),
            "date": str(period),
            "count": int(len(group)),
            "positive": round(float(counts.get("positive", 0) / count * 100), 1),
            "neutral": round(float(counts.get("neutral", 0) / count * 100), 1),
            "negative": round(float(counts.get("negative", 0) / count * 100), 1),
        })

    public_df = df.copy()
    topics = _make_topics(public_df, group_by)
    alerts = _make_alerts(public_df, timeline, topics, group_by)
    reviews = []
    for index, row in public_df.iterrows():
        reviews.append({
            "id": f"review-{index + 1}",
            "date": row["date"].strftime("%Y-%m-%d"),
            "review": str(row["review"]),
            "product": str(row["product"]),
            "category": str(row["category"]),
            "sentiment": str(row["sentiment"]),
            "confidence": round(float(row["confidence"]), 4),
        })
    reviews.sort(key=lambda r: r["date"], reverse=True)
    return {
        "source": "ai",
        "reviewCount": int(len(df)),
        "positivePct": pcts["positive"],
        "neutralPct": pcts["neutral"],
        "negativePct": pcts["negative"],
        "netSentiment": net,
        "timeline": timeline,
        "topics": topics,
        "alerts": alerts,
        "reviews": reviews,
        "analyzedAt": datetime.now(timezone.utc).isoformat(),
        "model": MODEL_NAME,
        "groupBy": group_by,
    }
