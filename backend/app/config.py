from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", populate_by_name=True)

    database_url: str = Field(..., alias="DATABASE_URL")
    secret_key: str = Field(..., alias="SECRET_KEY")
    access_token_expire_minutes: int = Field(60 * 8, alias="ACCESS_TOKEN_EXPIRE_MINUTES")
    upload_dir: str = Field("uploads", alias="UPLOAD_DIR")
    max_upload_size_bytes: int = Field(5 * 1024 * 1024, alias="MAX_UPLOAD_SIZE_BYTES")
    smtp_host: str = Field("", alias="SMTP_HOST")
    smtp_port: int = Field(587, alias="SMTP_PORT")
    smtp_user: str = Field("", alias="SMTP_USER")
    smtp_password: str = Field("", alias="SMTP_PASSWORD")
    emails_enabled: bool = Field(False, alias="EMAILS_ENABLED")
    frontend_url: str = Field("http://localhost:5173", alias="FRONTEND_URL")
    tomtom_api_key: str = Field("", alias="TOMTOM_API_KEY")


settings = Settings()
