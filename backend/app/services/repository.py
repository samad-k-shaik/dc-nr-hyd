from copy import deepcopy

from backend.app.models.schemas import DocumentDetail, DocumentStatus


class InMemoryDocumentRepository:
    def __init__(self):
        self.documents: dict[str, DocumentDetail] = {}

    def save(self, document: DocumentDetail) -> DocumentDetail:
        self.documents[document.id] = deepcopy(document)
        return deepcopy(document)

    def get(self, document_id: str) -> DocumentDetail | None:
        document = self.documents.get(document_id)
        return deepcopy(document) if document else None

    def list(self, status: DocumentStatus | None = None) -> list[DocumentDetail]:
        documents = [doc for doc in self.documents.values() if status is None or doc.status == status]
        return [deepcopy(doc) for doc in sorted(documents, key=lambda doc: doc.uploaded_at, reverse=True)]
