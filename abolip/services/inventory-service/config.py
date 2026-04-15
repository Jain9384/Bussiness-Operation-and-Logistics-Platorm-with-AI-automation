from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # App
    APP_NAME: str = "ABOLIP AGI Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    SECRET_KEY: str = "change-me-in-production"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://abolip:secret@postgres:5432/abolip"
    DATABASE_POOL_SIZE: int = 20

    # Redis
    REDIS_URL: str = "redis://redis:6379/0"

    # OpenAI
    OPENAI_API_KEY: str
    OPENAI_MODEL: str = "gpt-4o"
    OPENAI_TEMPERATURE: float = 0.1

    # External APIs
    GOOGLE_MAPS_KEY: str = ""
    OPENWEATHER_KEY: str = ""
    TWILIO_SID: str = ""
    TWILIO_TOKEN: str = ""
    TWILIO_FROM: str = ""

    # ML
    MODELS_DIR: str = "/app/models"
    MLFLOW_TRACKING_URI: str = "http://mlflow:5000"

    # FAISS
    FAISS_INDEX_PATH: str = "/app/data/faiss_index"

    # Agent
    AGENT_MAX_ITERATIONS: int = 10
    SIMULATION_ITERATIONS: int = 1000

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()
