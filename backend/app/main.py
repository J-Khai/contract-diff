from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.services.file_validation import are_duplicate_uploads, validate_uploaded_file


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/comparisons")
async def create_comparisons(
    original: UploadFile,
    revised: UploadFile,
) -> dict[str, object]:
    original_content = await original.read()
    revised_content = await revised.read()

    original_size = len(original_content)
    revised_size = len(revised_content)

    original_error = validate_uploaded_file(
        original.filename or "",
        original_size,
        "Original",
    )

    if original_error:
        raise HTTPException(status_code=400, detail=original_error)

    revised_error = validate_uploaded_file(
        revised.filename or "",
        revised_size,
        "Revised",
    )
    if revised_error:
        raise HTTPException(status_code=400, detail=revised_error)

    if are_duplicate_uploads(
        original.filename or "",
        original_size,
        revised.filename or "",
        revised_size,
    ):
        raise HTTPException(
            status_code=400,
            detail="Original and revised contracts must be different files.",
        )

    return {
        "run_id": "temporary-run-id",
        "status": "uploaded",
        "original": {
            "filename": original.filename,
            "size": original_size,
        },
        "revised": {
            "filename": revised.filename,
            "size": revised_size,
        },
    }
