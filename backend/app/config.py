
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "MeetMind AI"

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"

    DATABASE_URL: str = ""

    FRONTEND_ORIGIN: str = "http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def FRONTEND_ORIGINS(self) -> list[str]:
        origins = [
            "http://localhost:5173",
            "https://meet-mind-ai-nine.vercel.app",
        ]

        if self.FRONTEND_ORIGIN not in origins:
            origins.append(self.FRONTEND_ORIGIN)

        return origins


settings = Settings()
