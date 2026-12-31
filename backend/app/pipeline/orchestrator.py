"""Why this file: it runs the steps in order and records the status. Later tasks add steps here."""

import logging
from datetime import UTC, datetime

from backend.app.models.schemas import DocumentDetail, DocumentStatus
from backend.app.services.pdf_splitter import split_pages
from backend.app.services.repository import InMemoryDocumentRepository
from backend.app.services.storage import original_path, split_path

logger = logging.getLogger(__name__)


class Pipeline:
    """Run document-processing steps using the application's storage and repository."""

    def __init__(self, storage, repository: InMemoryDocumentRepository, bucket: str):
        self.storage = storage
        self.repository = repository
        self.bucket = bucket

    def _save(self, document: DocumentDetail) -> DocumentDetail:
        # Every save is a change, so record the time.
        document.updated_at = datetime.now(UTC)
        return self.repository.save(document)

    def run(self, document_id: str, mode: str = "full"):
        # The mode will select different pipeline paths when later tasks add classification
        # and extraction. Task 02 currently supports the complete splitting path only.
        if mode != "full":
            raise ValueError(f"Unsupported pipeline mode: {mode}")

        # Read a fresh copy so the pipeline works with the same repository abstraction
        # in fake mode now and with a persistent repository in a later task.
        document = self.repository.get(document_id)
        if document is None:
            raise KeyError(f"Document not found: {document_id}")

        # Save the state before starting work so clients can see that processing began.
        document.status = DocumentStatus.SPLITTING
        document.error = None
        self._save(document)

        try:
            # The original remains unchanged; each generated page is saved as a new object.
            data, _ = self.storage.download(
                self.bucket, original_path(document.id, document.file_name)
            )
            pages = split_pages(data)

            # Page numbers are one-based for users and four digits for stable sorting.
            for page_number, page_data in enumerate(pages, start=1):
                self.storage.upload(
                    self.bucket,
                    split_path(document.id, page_number),
                    page_data,
                    "application/pdf",
                )

            # Splitting is complete only after every page has been stored successfully.
            document.page_count = len(pages)
            return self._save(document)
        except Exception as exc:
            # Keep the document record so the reviewer can see what failed and rerun it later.
            logger.exception("Document pipeline failed for %s", document_id)
            document.status = DocumentStatus.FAILED
            document.error = str(exc)
            return self._save(document)
