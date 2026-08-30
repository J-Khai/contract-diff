MAX_FILE_SIZE = 10 * 1024 * 1024
SUPPORTED_EXTENSIONS = {".pdf", ".docx"}


def get_file_extension(filename: str) -> str:
    last_dot_index = filename.rfind(".")

    if last_dot_index == -1:
        return ""

    return filename[last_dot_index:].lower()


def validate_uploaded_file(
    filename: str,
    size: int,
    label: str,
) -> str | None:
    extension = get_file_extension(filename)

    if extension not in SUPPORTED_EXTENSIONS:
        return f"{label} contract must be a PDF or DOCX file."

    if size == 0:
        return f"{label} contract cannot be empty."

    if size > MAX_FILE_SIZE:
        return f"{label} contract exceeds the 10 MB size limit."

    return None


def are_duplicate_uploads(
    original_filename: str,
    original_size: int,
    revised_filename: str,
    revised_size: int,
) -> bool:
    return original_filename == revised_filename and original_size == revised_size
