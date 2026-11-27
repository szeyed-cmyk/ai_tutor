# AI Tutor BD - Configuration
import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
    OPENROUTER_BASE_URL: str = "https://openrouter.ai/api/v1"
    MODEL_NAME: str = os.getenv("MODEL_NAME", "openai/gpt-4o-mini")  # Default model
    APP_NAME: str = "AI Tutor BD"
    APP_TITLE: str = "AI Tutor for Bangladeshi Students"
    
    class Config:
        env_file = ".env"

settings = Settings()
