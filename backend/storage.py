import uuid
import aiofiles
from pathlib import Path
from fastapi import UploadFile

UPLOAD_DIR = Path("uploads")
MAX_FILE_SIZE = 20 * 1024 * 1024  # 20 MB

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".pdf"}
ALLOWED_CONTENT_TYPES = {
    "image/jpeg", "image/jpg", "image/png", "image/gif",
    "image/webp", "image/heic", "application/pdf",
}


async def save_file(upload: UploadFile) -> Path:
    UPLOAD_DIR.mkdir(exist_ok=True)

    fname = upload.filename or "upload"
    suffix = Path(fname).suffix.lower() or ".bin"

    if suffix not in ALLOWED_EXTENSIONS:
        content_type = (upload.content_type or "").lower()
        if content_type not in ALLOWED_CONTENT_TYPES:
            raise ValueError(
                f"Unsupported file type. Please upload an image (JPG, PNG, WEBP) or PDF."
            )

    content = await upload.read()
    if len(content) > MAX_FILE_SIZE:
        raise ValueError("File too large. Maximum size is 20 MB.")

    file_id = uuid.uuid4().hex
    file_path = UPLOAD_DIR / f"{file_id}{suffix}"

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    return file_path
