from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_check_does_not_load_model():
    response = client.get('/api/health')
    assert response.status_code == 200
    assert response.json()['status'] == 'ok'


def test_csv_requires_date_and_review_columns():
    response = client.post(
        '/api/analyze',
        files={'file': ('bad.csv', b'one,two\na,b\n', 'text/csv')},
    )
    assert response.status_code == 400
    assert 'date' in response.json()['detail'].lower()


def test_non_csv_upload_is_rejected():
    response = client.post(
        '/api/analyze',
        files={'file': ('notes.txt', b'date,review\n2026-01-01,Great', 'text/plain')},
    )
    assert response.status_code == 400
