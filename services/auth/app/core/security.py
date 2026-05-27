"""
JWT security utilities using RS256 (RSA asymmetric keys).

Security Architecture (blueprint Section 8):
- RS256: RSA asymmetric signing (private key signs, public key verifies)
- Short-lived access tokens (15 min) + long-lived refresh tokens (7 days)
- JTI-based token revocation via Redis blacklist
- OTP generation using cryptographically secure randomness

Key generation (run once, store keys in secrets manager):
    openssl genrsa -out private.pem 2048
    openssl rsa -in private.pem -pubout -out public.pem
"""

from __future__ import annotations

import logging
import secrets
import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

from jose import JWTError, jwt
from jose.exceptions import ExpiredSignatureError

from app.core.config import get_settings

logger = logging.getLogger(__name__)

# ── Constants ─────────────────────────────────────────────────────────────────
TOKEN_TYPE_ACCESS = "access"
TOKEN_TYPE_REFRESH = "refresh"

REDIS_KEY_BLACKLIST = "token:blacklist:{jti}"
REDIS_KEY_REFRESH = "token:refresh:{user_id}:{jti}"


# ── Custom exceptions ──────────────────────────────────────────────────────────

class TokenError(Exception):
    """Base exception for token errors."""


class TokenExpiredError(TokenError):
    """Token has expired."""


class TokenInvalidError(TokenError):
    """Token is invalid (bad signature, malformed, revoked)."""


# ── OTP ────────────────────────────────────────────────────────────────────────

def generate_otp(length: int = 6) -> str:
    """
    Generate a cryptographically secure numeric OTP.

    Uses secrets.randbelow for CSPRNG — NOT random.randint.

    Args:
        length: Number of digits (default: 6).

    Returns:
        Zero-padded numeric string of given length.
    """
    # secrets.randbelow is CSPRNG-backed
    return "".join(str(secrets.randbelow(10)) for _ in range(length))


def _now_utc() -> datetime:
    return datetime.now(UTC)


# ── Token Creation ─────────────────────────────────────────────────────────────

def create_access_token(
    user_id: str,
    role: str,
    extra_claims: dict[str, Any] | None = None,
) -> tuple[str, datetime]:
    """
    Create a short-lived RS256-signed JWT access token.

    Args:
        user_id: UUID of the authenticated user.
        role: User role ('passenger', 'driver', 'admin', 'super_admin').
        extra_claims: Optional extra payload fields.

    Returns:
        (encoded_token, expiry_datetime)
    """
    settings = get_settings()
    now = _now_utc()
    expiry = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    jti = str(uuid.uuid4())

    payload: dict[str, Any] = {
        "sub": user_id,
        "role": role,
        "type": TOKEN_TYPE_ACCESS,
        "jti": jti,
        "iat": now,
        "exp": expiry,
    }

    if extra_claims:
        payload.update(extra_claims)

    try:
        encoded: str = jwt.encode(
            payload,
            settings.JWT_PRIVATE_KEY,
            algorithm=settings.JWT_ALGORITHM,
        )
    except Exception as exc:
        logger.exception("Failed to create access token for user %s", user_id)
        raise TokenError("Token creation failed") from exc

    return encoded, expiry


def create_refresh_token(user_id: str) -> tuple[str, datetime, str]:
    """
    Create a long-lived RS256-signed JWT refresh token.

    Refresh tokens are stored in Redis and can be revoked individually
    or as a batch (all tokens for a user).

    Args:
        user_id: UUID of the authenticated user.

    Returns:
        (encoded_token, expiry_datetime, jti)
    """
    settings = get_settings()
    now = _now_utc()
    expiry = now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    jti = str(uuid.uuid4())

    payload: dict[str, Any] = {
        "sub": user_id,
        "type": TOKEN_TYPE_REFRESH,
        "jti": jti,
        "iat": now,
        "exp": expiry,
    }

    try:
        encoded: str = jwt.encode(
            payload,
            settings.JWT_PRIVATE_KEY,
            algorithm=settings.JWT_ALGORITHM,
        )
    except Exception as exc:
        logger.exception("Failed to create refresh token for user %s", user_id)
        raise TokenError("Token creation failed") from exc

    return encoded, expiry, jti


# ── Token Verification ─────────────────────────────────────────────────────────

def verify_token(
    token: str,
    expected_type: str = TOKEN_TYPE_ACCESS,
) -> dict[str, Any]:
    """
    Verify and decode a JWT token using the RS256 public key.

    Args:
        token: Encoded JWT string from Authorization header.
        expected_type: 'access' or 'refresh'.

    Returns:
        Decoded payload dictionary with user_id, role, jti, etc.

    Raises:
        TokenExpiredError: If token has expired.
        TokenInvalidError: If token signature/format is wrong.
    """
    settings = get_settings()

    try:
        payload: dict[str, Any] = jwt.decode(
            token,
            settings.JWT_PUBLIC_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
    except ExpiredSignatureError as exc:
        raise TokenExpiredError("Token has expired") from exc
    except JWTError as exc:
        raise TokenInvalidError(f"Invalid token: {exc}") from exc

    # Validate token type
    if payload.get("type") != expected_type:
        raise TokenInvalidError(
            f"Expected type '{expected_type}', got '{payload.get('type')}'"
        )

    # Validate required subject
    if not payload.get("sub"):
        raise TokenInvalidError("Missing 'sub' claim")

    return payload


def get_jti_from_token(token: str) -> str:
    """
    Extract JTI from token WITHOUT verifying signature.
    Used for blacklisting on logout.

    Args:
        token: Encoded JWT string.

    Returns:
        JTI string.

    Raises:
        TokenInvalidError: If JTI cannot be extracted.
    """
    try:
        claims: dict[str, Any] = jwt.get_unverified_claims(token)
        jti = claims.get("jti")
        if not isinstance(jti, str) or not jti:
            raise TokenInvalidError("Missing JTI claim")
        return jti
    except JWTError as exc:
        raise TokenInvalidError("Cannot extract JTI") from exc
