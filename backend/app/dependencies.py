"""Why this file: it chooses practice or real services once, so other files don't need to know which."""

from functools import lru_cache

from backend.app.config import Settings
from backend.app.services.repository import InMemoryDocumentRepository
from backend.app.services.storage import FakeStorage, GcsStorage


@lru_cache
def get_settings() -> Settings:
    # The cache gives the application one consistent settings object during its lifetime.
    return Settings()


@lru_cache
def get_storage():
    # One shared storage instance lets uploads remain available to later requests in fake mode.
    settings = get_settings()
    if settings.gcp_mode == "gcp":
        return GcsStorage(settings.gcp_project_id)
    return FakeStorage()


@lru_cache
def get_repository() -> InMemoryDocumentRepository:
    # One shared repository keeps document records available while the app is running.
    return InMemoryDocumentRepository()
