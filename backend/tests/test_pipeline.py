"""Why this file: it checks that the steps run in order and that errors are recorded."""

from datetime import UTC, datetime
from io import BytesIO

from backend.app.models.schemas import DocumentDetail, DocumentStatus
from backend.app.pipeline.orchestrator import Pipeline
from backend.app.services.repository import InMemoryDocumentRepository
from backend.app.services.storage import FakeStorage, original_path, split_path
from pypdf import PdfWriter


def make_pdf(page_count: int) -> bytes:
    writer = PdfWriter()
    for _ in range(page_count):
        writer.add_blank_page(width=595, height=842)
    output = BytesIO()
    writer.write(output)
    return output.getvalue()


def test_pipeline_splits_and_stores_pages():
    storage = FakeStorage()
    repository = InMemoryDocumentRepository()
    document = DocumentDetail(
        id="doc-123",
        file_name="bundle.pdf",
        size_bytes=1,
        status=DocumentStatus.UPLOADED,
        uploaded_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    repository.save(document)
    storage.upload("main", original_path(document.id, document.file_name), make_pdf(3), "application/pdf")

    result = Pipeline(storage, repository, "main").run(document.id)

    assert result.status == DocumentStatus.SPLITTING
    assert result.page_count == 3
    assert result.updated_at > document.updated_at
    assert storage.list("main", f"splits/{document.id}/") == [
        split_path(document.id, 1),
        split_path(document.id, 2),
        split_path(document.id, 3),
    ]


def test_pipeline_marks_broken_pdf_as_failed():
    storage = FakeStorage()
    repository = InMemoryDocumentRepository()
    document = DocumentDetail(
        id="doc-broken",
        file_name="broken.pdf",
        size_bytes=11,
        status=DocumentStatus.UPLOADED,
        uploaded_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    repository.save(document)
    storage.upload(
        "main",
        original_path(document.id, document.file_name),
        b"not a PDF",
        "application/pdf",
    )

    result = Pipeline(storage, repository, "main").run(document.id)

    assert result.status == DocumentStatus.FAILED
    assert result.error == "The uploaded file is not a readable PDF"
    assert result.updated_at > document.updated_at
