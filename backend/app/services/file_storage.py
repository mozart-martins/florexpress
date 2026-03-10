import os
import uuid

from fastapi import HTTPException, UploadFile, status

from app.config import settings


_ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp", "application/pdf"}
_ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}


def save_upload(category: str, upload: UploadFile) -> str:
    _validate_upload(upload)
    destination_path = _build_destination_path(category, upload.filename)
    _write_file_to_disk(destination_path, upload)
    return destination_path


def get_file_url(file_path: str | None) -> str | None:
    if file_path is None:
        return None
    return f"/uploads/{file_path}"


def _validate_upload(upload: UploadFile) -> None:
    _validate_mime_type(upload.content_type)
    _validate_file_extension(upload.filename)
    _validate_file_size(upload)


def _validate_mime_type(content_type: str) -> None:
    if content_type not in _ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Tipo de arquivo não permitido. Use JPG, PNG, WEBP ou PDF.",
        )


def _validate_file_extension(filename: str) -> None:
    _, extension = os.path.splitext(filename.lower())
    if extension not in _ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Extensão de arquivo não permitida.",
        )


def _validate_file_size(upload: UploadFile) -> None:
    content = upload.file.read()
    upload.file.seek(0)
    if len(content) > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Arquivo muito grande. Tamanho máximo permitido: 5MB.",
        )


def _build_destination_path(category: str, original_filename: str) -> str:
    _, extension = os.path.splitext(original_filename.lower())
    safe_filename = f"{uuid.uuid4()}{extension}"
    directory = os.path.join(settings.upload_dir, category)
    os.makedirs(directory, exist_ok=True)
    return os.path.join(category, safe_filename)


def _write_file_to_disk(relative_path: str, upload: UploadFile) -> None:
    full_path = os.path.join(settings.upload_dir, relative_path)
    with open(full_path, "wb") as destination:
        destination.write(upload.file.read())
