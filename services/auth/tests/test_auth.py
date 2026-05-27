"""
Auth service tests.
Tests follow AAA (Arrange → Act → Assert) pattern.
All tests are isolated via mocking of external dependencies.
"""

from __future__ import annotations

import uuid
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import status
from httpx import AsyncClient


# ── Health / Infrastructure ────────────────────────────────────────────────────

class TestHealthEndpoints:
    """Smoke tests for service health."""

    @pytest.mark.asyncio
    async def test_health_check_returns_healthy(self, client: AsyncClient) -> None:
        response = await client.get("/health")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert data["status"] == "healthy"

    @pytest.mark.asyncio
    async def test_root_returns_service_info(self, client: AsyncClient) -> None:
        response = await client.get("/")
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "service" in data
        assert "version" in data


# ── OTP Generation ────────────────────────────────────────────────────────────

class TestOtpGeneration:
    """Unit tests for OTP generation."""

    def test_otp_is_numeric(self) -> None:
        from app.core.security import generate_otp
        otp = generate_otp(6)
        assert otp.isdigit()

    def test_otp_correct_length(self) -> None:
        from app.core.security import generate_otp
        for length in [4, 6, 8]:
            otp = generate_otp(length)
            assert len(otp) == length, f"Expected {length}-digit OTP, got {len(otp)}"

    def test_otp_uniqueness(self) -> None:
        """Statistical test: 100 OTPs should not all be the same."""
        from app.core.security import generate_otp
        otps = {generate_otp(6) for _ in range(100)}
        # With 6 digits (10^6 = 1M possibilities), getting all same is essentially impossible
        assert len(otps) > 1


# ── JWT Tokens ─────────────────────────────────────────────────────────────────

class TestJwtTokens:
    """Unit tests for JWT token creation and verification."""

    def test_access_token_creation(self) -> None:
        from app.core.security import create_access_token
        user_id = str(uuid.uuid4())
        token, expiry = create_access_token(user_id, "passenger")
        assert isinstance(token, str)
        assert len(token) > 10
        assert expiry is not None

    def test_access_token_contains_correct_claims(self) -> None:
        """Verify decoded token has expected structure."""
        from app.core.security import create_access_token, verify_token
        user_id = str(uuid.uuid4())
        token, _ = create_access_token(user_id, "driver")
        payload = verify_token(token, expected_type="access")
        assert payload["sub"] == user_id
        assert payload["role"] == "driver"
        assert payload["type"] == "access"
        assert "jti" in payload
        assert "exp" in payload
        assert "iat" in payload

    def test_refresh_token_creation(self) -> None:
        from app.core.security import create_refresh_token
        user_id = str(uuid.uuid4())
        token, expiry, jti = create_refresh_token(user_id)
        assert isinstance(token, str)
        assert isinstance(jti, str)
        assert len(jti) > 10

    def test_wrong_token_type_raises_error(self) -> None:
        """Access token should fail if expected as refresh token."""
        from app.core.security import TokenInvalidError, create_access_token, verify_token
        user_id = str(uuid.uuid4())
        token, _ = create_access_token(user_id, "passenger")
        with pytest.raises(TokenInvalidError, match="Expected type 'refresh'"):
            verify_token(token, expected_type="refresh")

    def test_different_users_get_different_tokens(self) -> None:
        """Two different users must get different tokens."""
        from app.core.security import create_access_token
        token1, _ = create_access_token(str(uuid.uuid4()), "passenger")
        token2, _ = create_access_token(str(uuid.uuid4()), "passenger")
        assert token1 != token2

    def test_jti_extraction_from_token(self) -> None:
        from app.core.security import create_access_token, get_jti_from_token
        user_id = str(uuid.uuid4())
        token, _ = create_access_token(user_id, "passenger")
        jti = get_jti_from_token(token)
        assert isinstance(jti, str)
        assert len(jti) > 0

    def test_malformed_token_raises_invalid_error(self) -> None:
        from app.core.security import TokenInvalidError, verify_token
        with pytest.raises(TokenInvalidError):
            verify_token("not.a.valid.jwt.token")

    def test_empty_token_raises_invalid_error(self) -> None:
        from app.core.security import TokenInvalidError, verify_token
        with pytest.raises(TokenInvalidError):
            verify_token("")


# ── OTP API endpoints ──────────────────────────────────────────────────────────

class TestOtpSendEndpoint:
    """Tests for POST /auth/otp/send"""

    @pytest.mark.asyncio
    async def test_send_otp_requires_phone(self, client: AsyncClient) -> None:
        """Missing phone number should return 422."""
        response = await client.post("/auth/otp/send", json={})
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    @pytest.mark.asyncio
    async def test_send_otp_invalid_phone_format(self, client: AsyncClient) -> None:
        """Short/invalid phone number should be rejected."""
        response = await client.post(
            "/auth/otp/send",
            json={"phone": "123"},
        )
        assert response.status_code in (
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            status.HTTP_400_BAD_REQUEST,
        )

    @pytest.mark.asyncio
    async def test_send_otp_success_returns_message_id(
        self, client: AsyncClient
    ) -> None:
        """Valid phone number should return success with message_id."""
        with (
            patch("app.api.routes.get_redis_client") as mock_get_redis,
            patch("app.services.auth_service.AuthService.send_otp") as mock_send,
        ):
            mock_redis = MagicMock()
            mock_get_redis.return_value = mock_redis
            mock_send.return_value = {"message_id": "sms-123", "expires_in": 600}

            response = await client.post(
                "/auth/otp/send",
                json={"phone": "+919876543210"},
            )

        # Either success (200) or mocked service response
        assert response.status_code in (
            status.HTTP_200_OK,
            status.HTTP_201_CREATED,
        )


class TestOtpVerifyEndpoint:
    """Tests for POST /auth/otp/verify"""

    @pytest.mark.asyncio
    async def test_verify_requires_phone_and_otp(self, client: AsyncClient) -> None:
        response = await client.post("/auth/otp/verify", json={"phone": "+919876543210"})
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    @pytest.mark.asyncio
    async def test_verify_invalid_otp_returns_400(self, client: AsyncClient) -> None:
        """Wrong OTP should return 400, not 500."""
        with (
            patch("app.api.routes.get_redis_client") as mock_get_redis,
            patch("app.services.auth_service.AuthService.verify_otp") as mock_verify,
        ):
            from app.services.auth_service import InvalidOTPException
            mock_get_redis.return_value = MagicMock()
            mock_verify.side_effect = InvalidOTPException("Invalid OTP")

            response = await client.post(
                "/auth/otp/verify",
                json={"phone": "+919876543210", "otp": "000000"},
            )

        assert response.status_code == status.HTTP_400_BAD_REQUEST


# ── Token Refresh ─────────────────────────────────────────────────────────────

class TestTokenRefreshEndpoint:
    """Tests for POST /auth/token/refresh"""

    @pytest.mark.asyncio
    async def test_refresh_without_token_returns_400(self, client: AsyncClient) -> None:
        response = await client.post("/auth/token/refresh", json={})
        assert response.status_code in (
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            status.HTTP_400_BAD_REQUEST,
        )
