"""Application settings and configuration."""

from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # App Configuration
    APP_NAME: str = "Ride2Go Ride Service"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://user:password@localhost:5432/ride2go_ride"
    DB_POOL_SIZE: int = 20
    DB_MAX_OVERFLOW: int = 10
    DB_POOL_RECYCLE: int = 3600

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_CACHE_TTL: int = 3600

    # Kafka Configuration
    KAFKA_BOOTSTRAP_SERVERS: str = "localhost:9092"
    KAFKA_CONSUMER_GROUP: str = "ride-service"

    # Auth Service
    AUTH_SERVICE_URL: str = "http://auth-service:8000"

    # Matching Configuration
    MAX_DISTANCE_KM: float = 5.0  # Max distance for driver matching
    MAX_MATCHING_TIME_SECONDS: int = 30  # Max time to find matching driver

    # Pricing Configuration
    BASE_FARE_MINI: float = 2.0
    BASE_FARE_SEDAN: float = 2.5
    BASE_FARE_SUV: float = 3.0
    BASE_FARE_PREMIUM: float = 4.0

    DISTANCE_RATE_PER_KM: dict[str, float] = {
        "MINI": 0.5,
        "SEDAN": 0.6,
        "SUV": 0.8,
        "PREMIUM": 1.0,
    }

    TIME_RATE_PER_MINUTE: dict[str, float] = {
        "MINI": 0.1,
        "SEDAN": 0.12,
        "SUV": 0.15,
        "PREMIUM": 0.2,
    }

    PLATFORM_FEE_PERCENTAGE: float = 0.1  # 10% platform fee
    SURGE_MULTIPLIER_LOW: float = 1.0
    SURGE_MULTIPLIER_MEDIUM: float = 1.5
    SURGE_MULTIPLIER_HIGH: float = 2.0

    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost",
        "http://localhost:3000",
        "http://localhost:5173",
    ]
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOW_METHODS: list[str] = ["*"]
    CORS_ALLOW_HEADERS: list[str] = ["*"]

    # Logging
    LOG_LEVEL: str = "INFO"

    class Config:
        """Pydantic config."""

        env_file = ".env"
        case_sensitive = True
        extra = "ignore"


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
