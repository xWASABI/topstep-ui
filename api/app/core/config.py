import os
from typing import List
from pydantic import BaseSettings
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Settings(BaseSettings):
    # API configuration
    API_BASE_URL: str = os.getenv("API_BASE_URL", "https://api.topstepx.com")
    PORT: int = int(os.getenv("PORT", 8000))
    DEBUG: bool = os.getenv("DEBUG", "True").lower() in ("true", "1", "t")
    
    # JWT configuration
    JWT_SECRET: str = os.getenv("JWT_SECRET", "replace_this_with_a_secure_secret_in_production")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # CORS configuration
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",  # React frontend
        "http://localhost:8000",  # API itself
    ]
    
    class Config:
        case_sensitive = True

settings = Settings()
