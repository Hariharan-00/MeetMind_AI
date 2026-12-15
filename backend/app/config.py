
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "MeetMind AI"

    GEMINI_API_KEY: str = ""
    # GEMINI_MODEL: str = "gemini-3.8-flash"
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    DATABASE_URL: str = ""

    FRONTEND_ORIGIN: str = "http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
