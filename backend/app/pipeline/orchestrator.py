import logging

from backend.app.models.schemas import DocumentStatus
from backend.app.services.pdf_splitter import split_pages
from backend.app.services.repository import InMemoryDocumentRepository
from backend.app.services.storage import original_path, split_path

logger = logging.getLogger(__name__)


class Pipeline:
    """Runs document-processing steps using injected storage and repository services."""

    def __init__(self, storage, repository: InMemoryDocumentRepository, bucket: str):
        self.storage = storage
        self.repository = repository
        self.bucket = bucket

    def run(self, document_id: str, mode: str = "full"):
        if mode != "full":
            raise ValueError(f"Unsupported pipeline mode: {mode}")

        document = self.repository.get(document_id)
        if document is None:
            raise KeyError(f"Document not found: {document_id}")

        document.status = DocumentStatus.SPLITTING
        document.error = None
        self.repository.save(document)

        try:
            data, _ = self.storage.download(
                self.bucket, original_path(document.id, document.file_name)
            )
            pages = split_pages(data)
            for page_number, page_data in enumerate(pages, start=1):
                self.storage.upload(
                    self.bucket,
                    split_path(document.id, page_number),
                    page_data,
                    "application/pdf",
                )
            document.page_count = len(pages)
            return self.repository.save(document)
        except Exception as exc:
            logger.exception("Document pipeline failed for %s", document_id)
            document.status = DocumentStatus.FAILED
            document.error = str(exc)
            return self.repository.save(document)
