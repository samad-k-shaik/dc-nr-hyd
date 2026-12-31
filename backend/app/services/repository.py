"""Why this file: it saves and finds document records. Task 12 adds Firestore here."""

from copy import deepcopy
from threading import Lock

from backend.app.models.schemas import DocumentDetail, DocumentStatus


class InMemoryDocumentRepository:
    """Stores document metadata in memory until the Firestore task is implemented."""
    def __init__(self):
        self.documents: dict[str, DocumentDetail] = {}
        self._next_id = 1
        self._id_lock = Lock()

    def next_document_id(self) -> str:
        """Return the next nine-digit document ID safely for close-together uploads."""
        with self._id_lock:
            document_id = f"doc-{self._next_id:09d}"
            self._next_id += 1
            return document_id

    def save(self, document: DocumentDetail) -> DocumentDetail:
        # Deep copies stop callers from changing the stored record accidentally.
        self.documents[document.id] = deepcopy(document)
        return deepcopy(document)

    def get(self, document_id: str) -> DocumentDetail | None:
        document = self.documents.get(document_id)
        return deepcopy(document) if document else None

    def list(self, status: DocumentStatus | None = None) -> list[DocumentDetail]:
        # Newest uploads appear first, with an optional status filter for reviewers.
        documents = [doc for doc in self.documents.values() if status is None or doc.status == status]
        return [deepcopy(doc) for doc in sorted(documents, key=lambda doc: doc.uploaded_at, reverse=True)]
