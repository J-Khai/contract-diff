from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_create_comparison_accepts_two_uploaded_files() -> None:
    files = {
        "original": (
            "original.pdf",
            b"Original contract text",
            "application/pdf",
        ),
        "revised": (
            "revised.pdf",
            b"Revised contract text",
            "application/pdf",
        ),
    }

    response = client.post("/comparisons", files=files)

    assert response.status_code == 200
    assert response.json() == {
        "run_id": "temporary-run-id",
        "status": "uploaded",
        "original": {
            "filename": "original.pdf",
            "size": 22,
        },
        "revised": {
            "filename": "revised.pdf",
            "size": 21,
        },
    }
