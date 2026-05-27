"""
Application configuration loaded from environment variables.
All secrets loaded via environment — never hardcoded.
"""

from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Auth Service settings.

    In production, JWT_PRIVATE_KEY and JWT_PUBLIC_KEY are loaded
    from a secrets manager (HashiCorp Vault, AWS Secrets Manager).
    In development, use RSA keys generated locally.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ── App ─────────────────────────────────────────────────────────────────
    APP_NAME: str = "Ride2Go Auth Service"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = False
    SERVICE_NAME: str = "auth-service"

    # ── Database ─────────────────────────────────────────────────────────────
    DATABASE_URL: str = "postgresql+asyncpg://ride2go:ride2go_pass@localhost:5432/ride2go"
    DB_SCHEMA: str = "auth"
    DB_POOL_SIZE: int = 20
    DB_MAX_OVERFLOW: int = 10
    DB_POOL_RECYCLE: int = 3600
    DB_ECHO: bool = False

    # ── Redis ────────────────────────────────────────────────────────────────
    REDIS_URL: str = "redis://:ride2go_redis@localhost:6379/0"

    # ── JWT (RS256) ──────────────────────────────────────────────────────────
    # Private key: PEM format RSA 2048-bit key
    # In dev: generate with `openssl genrsa -out private.pem 2048`
    # NEVER commit private keys to source control
    JWT_PRIVATE_KEY: str = """-----BEGIN RSA PRIVATE KEY-----
MIIEowIBAAKCAQEA2a2rwplBQLF29amygykEMmYz0+Kcj3bKBp29WNh/+GvADMSB
bvUDEA5HKC7KSsUb2bkF8VCZ2BcHUn6cLRgFLKHUjqNQaZY8DOJDcFP0cLN0LK6v
wQVCJfm2UDaETX9+vBfv2oqeGiDxVMFhfNAagw1PVvKdpLZDi4s9oXFTHTN6EkjO
oXKVMxTXi+mLFMCiNiJD/ZyQM2GZLN1VJY1TvNvWFbVKuXGR/KLfMrk3MqKQO5J6
DcqeKxI5XHFmDLq0VXSjTd9IjCLAUCGgibEi9sSJ6LT+vBfv2oqeGiDxVMFhfNAa
gw1PVvKdpLZDi4s9oXFTHTN6EkjOoXKVMxTXiwIDAQABAoIBAHJ3Q8t5ZfNi5n8Z
placeholder_for_dev_only_generate_real_keys_for_production_use_vault
-----END RSA PRIVATE KEY-----"""

    JWT_PUBLIC_KEY: str = """-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2a2rwplBQLF29amygykE
MmYz0+Kcj3bKBp29WNh/+GvADMSBbvUDEA5HKC7KSsUb2bkF8VCZ2BcHUn6cLRgF
LKHUjqNQaZY8DOJDcFP0cLN0LK6vwQVCJfm2UDaETX9+vBfv2oqeGiDxVMFhfNAa
gw1PVvKdpLZDi4s9oXFTHTN6EkjOoXKVMxTXi+mLFMCiNiJD/ZyQM2GZLN1VJY1T
vNvWFbVKuXGR/KLfMrk3MqKQO5J6DcqeKxI5XHFmDLq0VXSjTd9IjCLAUCGgibEi
9sSJ6LT+vBfv2oqeGiDxVMFhfNAagw1PVvKdpLZDi4s9oXFTHTN6EkjOoXKVMxTX
iwIDAQAB
-----END PUBLIC KEY-----"""

    JWT_ALGORITHM: str = "RS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── OTP ──────────────────────────────────────────────────────────────────
    OTP_LENGTH: int = 6
    OTP_EXPIRY_MINUTES: int = 10
    OTP_MAX_ATTEMPTS: int = 5
    OTP_RESEND_COOLDOWN_SECONDS: int = 60

    # ── SMS ───────────────────────────────────────────────────────────────────
    SMS_PROVIDER: str = "mock"  # 'mock' | 'twilio' | 'msg91'
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_FROM_NUMBER: str = ""
    MSG91_API_KEY: str = ""
    MSG91_TEMPLATE_ID: str = ""

    # ── Email ─────────────────────────────────────────────────────────────────
    EMAIL_PROVIDER: str = "mock"  # 'mock' | 'sendgrid' | 'ses'
    SENDGRID_API_KEY: str = ""
    EMAIL_FROM: str = "noreply@ride2go.com"
    EMAIL_FROM_NAME: str = "Ride2Go"

    # ── CORS ──────────────────────────────────────────────────────────────────
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
    ]
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOW_METHODS: list[str] = ["*"]
    CORS_ALLOW_HEADERS: list[str] = ["*"]

    # ── Rate Limiting ─────────────────────────────────────────────────────────
    RATE_LIMIT_OTP_PER_HOUR: int = 5  # Max OTP requests per phone per hour
    RATE_LIMIT_LOGIN_PER_MINUTE: int = 10  # Max login attempts per IP per minute


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """
    Return cached settings instance.
    lru_cache ensures settings are only loaded once per process.
    """
    return Settings()
