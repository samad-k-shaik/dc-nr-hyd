"""Why this file: it starts the pipeline after the upload is answered. Task 13 adds Cloud Tasks here."""

from backend.app.pipeline.orchestrator import Pipeline


def dispatch(document_id: str, mode: str, storage, repository, bucket: str) -> None:
    """Run a document pipeline job using the application's service instances."""
    Pipeline(storage, repository, bucket).run(document_id, mode)
