from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
MAX_FILE_SIZE = 10 * 1024 * 1024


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


def test_create_comparison_rejects_unsupported_original_file_extension() -> None:
    files = {
        "original": (
            "original.txt",
            b"Original contract text",
            "text/plain",
        ),
        "revised": (
            "revised.pdf",
            b"Revised contract text",
            "application/pdf",
        ),
    }

    response = client.post("/comparisons", files=files)

    assert response.status_code == 400
    assert response.json() == {
        "detail": "Original contract must be a PDF or DOCX file."
    }


def test_create_comparison_rejects_empty_revised_file() -> None:
    files = {
        "original": (
            "original.pdf",
            b"Original contract text",
            "application/pdf",
        ),
        "revised": (
            "revised.docx",
            b"",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ),
    }

    response = client.post("/comparisons", files=files)

    assert response.status_code == 400
    assert response.json() == {"detail": "Revised contract cannot be empty."}


def test_create_comparison_rejects_oversized_original_file() -> None:
    files = {
        "original": (
            "original.pdf",
            b"a" * (MAX_FILE_SIZE + 1),
            "application/pdf",
        ),
        "revised": (
            "revised.pdf",
            b"Revised contract text",
            "application/pdf",
        ),
    }

    response = client.post("/comparisons", files=files)

    assert response.status_code == 400
    assert response.json() == {
        "detail": "Original contract exceeds the 10 MB size limit."
    }


def test_create_comparison_rejects_duplicate_uploads() -> None:
    files = {
        "original": (
            "contract.pdf",
            b"Same contract text",
            "application/pdf",
        ),
        "revised": (
            "contract.pdf",
            b"Same contract text",
            "application/pdf",
        ),
    }

    response = client.post("/comparisons", files=files)

    assert response.status_code == 400
    assert response.json() == {
        "detail": "Original and revised contracts must be different files."
    }
