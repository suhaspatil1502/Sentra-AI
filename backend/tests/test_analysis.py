import pandas as pd

from app.services.analysis import analyze_dataframe


def test_time_series_and_negative_shift_are_returned():
    rows = []
    predictions = []
    jan_reviews = [
        'Excellent quality and quick delivery.',
        'Great product and helpful service.',
        'Really happy with this purchase.',
        'The product feels durable and premium.',
        'Works well and setup was easy.',
        'Good value for the price.',
    ]
    feb_reviews = [
        'Package arrived very late and damaged.',
        'Battery stopped charging after two days.',
        'Customer support never replied to my request.',
        'The item broke and the return process is slow.',
        'Shipping took much longer than expected.',
        'The product is okay overall.',
    ]
    for day, review in enumerate(jan_reviews, start=2):
        rows.append({'date': pd.Timestamp(2026, 1, day), 'review': review, 'product': 'Demo product', 'category': 'Electronics'})
        predictions.append({'sentiment': 'positive' if day < 7 else 'neutral', 'confidence': 0.9})
    feb_labels = ['negative', 'negative', 'negative', 'negative', 'negative', 'neutral']
    for day, (review, label) in enumerate(zip(feb_reviews, feb_labels), start=2):
        rows.append({'date': pd.Timestamp(2026, 2, day), 'review': review, 'product': 'Demo product', 'category': 'Electronics'})
        predictions.append({'sentiment': label, 'confidence': 0.9})

    result = analyze_dataframe(pd.DataFrame(rows), predictions, 'month')
    assert result['source'] == 'ai'
    assert result['reviewCount'] == 12
    assert len(result['timeline']) == 2
    assert result['timeline'][0]['period'] == 'Jan 2026'
    assert result['timeline'][1]['negative'] > result['timeline'][0]['negative']
    assert result['alerts']
    assert result['alerts'][0]['changePp'] > 0
