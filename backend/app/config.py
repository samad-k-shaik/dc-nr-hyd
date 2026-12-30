from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Settings come from environment variables or backend/.env; fake mode is safe by default.
    model_config = SettingsConfigDict(env_file="backend/.env", extra="ignore")

    gcp_mode: str = Field(default="fake", pattern="^(fake|gcp)$")
    gcp_project_id: str | None = None
    storage_bucket: str = "raw_dataset_narendra"
    max_upload_mb: int = 20
