"""Why this file: it starts the pipeline after the upload is answered. Task 13 adds Cloud Tasks here."""

from backend.app.pipeline.orchestrator import Pipeline


def dispatch(document_id: str, mode: str, storage, repository, bucket: str) -> None:
    """Run one background pipeline job with the same services used by the API."""
    # FastAPI calls this function after returning the upload response, so a large PDF
    # does not make the person wait for every page to be written.
    Pipeline(storage, repository, bucket).run(document_id, mode)
