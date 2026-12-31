from datetime import UTC, datetime
from pathlib import PurePath

from backend.app.config import Settings
from backend.app.dependencies import get_repository, get_settings, get_storage
from backend.app.models.schemas import (
    DocumentDetail,
    DocumentFiles,
    DocumentStatus,
    DocumentSummary,
)
from backend.app.services.repository import InMemoryDocumentRepository
from backend.app.services.storage import FakeStorage, original_path
from backend.app.services.tasks import dispatch
from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, Query, UploadFile
from fastapi.responses import Response

router = APIRouter(prefix="/api/documents", tags=["documents"])


def safe_file_name(name: str) -> str:
    # Keep only the final filename so a client cannot write outside its document folder.
    return PurePath(name or "upload.pdf").name


@router.post("", response_model=DocumentSummary, status_code=201)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
    storage: FakeStorage = Depends(get_storage),
    repository: InMemoryDocumentRepository = Depends(get_repository),
):
    # Read once so validation and storage use exactly the same uploaded bytes.
    data = await file.read()
    if len(data) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File is too large")
    if not data.startswith(b"%PDF"):
        raise HTTPException(status_code=415, detail="File must be a PDF")
    # Sequential IDs make storage folders easy to find without exposing the filename.
    now = datetime.now(UTC)
    document_id = repository.next_document_id()
    file_name = safe_file_name(file.filename or "upload.pdf")
    document = DocumentDetail(
        id=document_id, file_name=file_name, size_bytes=len(data), status=DocumentStatus.UPLOADED,
        uploaded_at=now, updated_at=now,
    )
    storage.upload(
        settings.storage_bucket,
        original_path(document_id, file_name),
        data,
        "application/pdf",
    )
    saved = repository.save(document)
    background_tasks.add_task(
        dispatch,
        document_id,
        "full",
        storage,
        repository,
        settings.storage_bucket,
    )
    return saved


@router.get("", response_model=list[DocumentSummary])
def list_documents(status: DocumentStatus | None = Query(default=None), repository=Depends(get_repository)):
    return repository.list(status)


@router.get("/{document_id}", response_model=DocumentDetail)
def get_document(document_id: str, repository=Depends(get_repository)):
    document = repository.get(document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document


@router.get("/{document_id}/pdf-url")
def get_pdf_url(
    document_id: str,
    settings: Settings = Depends(get_settings),
    repository=Depends(get_repository),
    storage=Depends(get_storage),
):
    document = repository.get(document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    # The link expires so the private document is not exposed permanently.
    url, expires_at = storage.signed_url(settings.storage_bucket, original_path(document_id, document.file_name))
    return {"url": url, "expiresAt": expires_at}


@router.get("/{document_id}/files", response_model=DocumentFiles)
def list_document_files(
    document_id: str,
    settings: Settings = Depends(get_settings),
    repository=Depends(get_repository),
    storage=Depends(get_storage),
):
    document = repository.get(document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    split_prefix = f"splits/{document_id}/"
    paths = [
        original_path(document_id, document.file_name),
        *storage.list(settings.storage_bucket, split_prefix),
    ]
    return DocumentFiles(mode=settings.gcp_mode, bucket=settings.storage_bucket, paths=paths)


@router.get("/storage/{bucket}/{path:path}", include_in_schema=False)
def serve_fake_file(
    bucket: str,
    path: str,
    settings: Settings = Depends(get_settings),
    storage=Depends(get_storage),
):
    if settings.gcp_mode == "gcp":
        raise HTTPException(status_code=404, detail="File not found")
    try:
        data, content_type = storage.download(bucket, path)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="File not found") from exc
    return Response(content=data, media_type=content_type)
