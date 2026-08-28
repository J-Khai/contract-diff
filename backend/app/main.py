from fastapi import FastAPI, UploadFile


app = FastAPI()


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

    return {
        "run_id": "temporary-run-id",
        "status": "uploaded",
        "original": {
            "filename": original.filename,
            "size": len(original_content),
        },
        "revised": {
            "filename": revised.filename,
            "size": len(revised_content),
        },
    }
