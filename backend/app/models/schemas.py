"""Why this file: it describes the data we send as JSON. Change the UI's `types.ts` together with it."""

from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, ConfigDict


def camel_case(value: str) -> str:
    parts = value.split("_")
    return parts[0] + "".join(part.capitalize() for part in parts[1:])


class ApiModel(BaseModel):
    """Shared by every model, so all JSON names are written the same way."""

    # API responses use camelCase while Python code uses the more readable snake_case.
    model_config = ConfigDict(alias_generator=camel_case, populate_by_name=True)


class DocumentStatus(StrEnum):
    # These statuses describe the document's journey through the future pipeline.
    UPLOADED = "uploaded"
    SPLITTING = "splitting"
    CLASSIFYING = "classifying"
    EXTRACTING = "extracting"
    SCORING = "scoring"
    NEEDS_REVIEW = "needs_review"
    COMPLETED = "completed"
    FAILED = "failed"


class Box(ApiModel):
    x: float
    y: float
    width: float
    height: float


class ExtractedField(ApiModel):
    id: str
    key: str
    label: str
    section: str
    value: str | None = None
    normalized_value: str | None = None
    confidence: float = 0
    page: int = 1
    box: Box | None = None
    corrected: bool = False
    original_value: str | None = None


class LineItemTable(ApiModel):
    id: str
    label: str
    columns: list[dict[str, str]] = []
    rows: list[dict[str, object]] = []


class SubDocument(ApiModel):
    id: str
    vendor: str | None = None
    type: str | None = None
    label: str = "Unknown"
    pages: list[int] = []
    classifier_confidence: float = 0
    label_confirmed: bool = False
    confidence: float = 0
    warnings: list[str] = []
    fields: list[ExtractedField] = []
    tables: list[LineItemTable] = []


class DocumentSummary(ApiModel):
    id: str
    file_name: str
    size_bytes: int
    status: DocumentStatus
    page_count: int | None = None
    document_types: list[str] = []
    overall_confidence: float | None = None
    low_confidence_count: int = 0
    attempts: int = 0
    error: str | None = None
    uploaded_at: datetime
    updated_at: datetime
    approved_at: datetime | None = None
    exported_at: datetime | None = None


class DocumentDetail(DocumentSummary):
    sub_documents: list[SubDocument] = []


class DocumentFiles(ApiModel):
    """Where the files of one document are stored."""

    # "fake" means the files are only in this computer's memory, not in Google Cloud.
    mode: str
    bucket: str
    paths: list[str] = []
