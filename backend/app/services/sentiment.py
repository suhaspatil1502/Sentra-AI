"""Lazy-loaded Hugging Face sentiment classifier for English customer reviews."""
from __future__ import annotations

from functools import lru_cache
from typing import Any

MODEL_NAME = "cardiffnlp/twitter-roberta-base-sentiment-latest"


@lru_cache(maxsize=1)
def get_classifier() -> Any:
    """Load the model only when a user requests real analysis."""
    try:
        from transformers import pipeline
    except ImportError as exc:  # pragma: no cover - depends on local installation
        raise RuntimeError(
            "AI dependencies are not installed. Install backend/requirements.txt and retry."
        ) from exc
    try:
        return pipeline(
            "text-classification",
            model=MODEL_NAME,
            tokenizer=MODEL_NAME,
            device=-1,
        )
    except Exception as exc:  # model download/cache/network failures
        raise RuntimeError(
            f"Could not load the sentiment model '{MODEL_NAME}'. Check internet access "
            "for the first download, then retry."
        ) from exc


def _canonical_label(raw_label: str, config: Any | None = None) -> str:
    label = (raw_label or "").strip().lower().replace(" ", "_")
    if config is not None and label.startswith("label_"):
        try:
            index = int(label.split("_")[-1])
            mapped = str(config.id2label.get(index, config.id2label.get(str(index), ""))).lower()
            if mapped:
                label = mapped
        except (ValueError, AttributeError):
            pass
    if "positive" in label or label in {"pos", "label_2"}:
        return "positive"
    if "negative" in label or label in {"neg", "label_0"}:
        return "negative"
    if "neutral" in label or label in {"neu", "label_1"}:
        return "neutral"
    raise RuntimeError(f"The configured model returned an unsupported sentiment label: {raw_label!r}")


def classify_reviews(texts: list[str], batch_size: int = 16) -> list[dict[str, float | str]]:
    """Return one sentiment label and confidence score for every text."""
    if not texts:
        return []
    classifier = get_classifier()
    clean_texts = [str(text)[:4000] for text in texts]
    try:
        outputs = classifier(clean_texts, batch_size=batch_size, truncation=True)
    except Exception as exc:
        raise RuntimeError(f"Sentiment inference failed: {exc}") from exc

    # Transformers normally yields one dictionary per text for text-classification.
    # Normalize a single-text result as well so the endpoint is robust across versions.
    if isinstance(outputs, dict):
        outputs = [outputs]
    if len(clean_texts) == 1 and outputs and isinstance(outputs[0], list):
        outputs = [outputs[0]]

    config = getattr(getattr(classifier, "model", None), "config", None)
    predictions: list[dict[str, float | str]] = []
    for item in outputs:
        if isinstance(item, list):
            if not item:
                raise RuntimeError("The sentiment model returned an empty prediction.")
            item = max(item, key=lambda row: float(row.get("score", 0.0)))
        label = _canonical_label(str(item.get("label", "")), config)
        score = float(item.get("score", 0.0))
        predictions.append({"sentiment": label, "confidence": max(0.0, min(1.0, score))})

    if len(predictions) != len(clean_texts):
        raise RuntimeError("The sentiment model returned a different number of results than expected.")
    return predictions


def is_model_loaded() -> bool:
    """Report whether the lazy model loader has successfully populated its cache."""
    return get_classifier.cache_info().currsize > 0
