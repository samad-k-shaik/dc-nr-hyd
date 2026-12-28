from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="backend/.env", extra="ignore")

    gcp_mode: str = Field(default="fake", pattern="^(fake|gcp)$")
    gcp_project_id: str | None = None
    max_upload_mb: int = 20
