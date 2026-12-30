"""Why this file: every setting is in one place, so nobody writes a bucket name or a limit in the code."""

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Settings come from environment variables or backend/.env; fake mode is safe by default.
    model_config = SettingsConfigDict(env_file="backend/.env", extra="ignore")

    gcp_mode: str = Field(default="fake", pattern="^(fake|gcp)$")
    gcp_project_id: str | None = None
    storage_bucket: str = "your-project-id-doc-ai"
    max_upload_mb: int = 20
