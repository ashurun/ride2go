"""Authentication service for OTP and token management."""

import logging
from typing import Optional

import httpx
from redis import Redis
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_otp,
)
from app.models.user import User, UserRole, UserStatus
from app.schemas.auth import TokenResponse, UserResponse

logger = logging.getLogger(__name__)


class AuthServiceException(Exception):
    """Base exception for auth service."""

    pass


class InvalidOTPException(AuthServiceException):
    """Raised when OTP is invalid or expired."""

    pass


class UserNotFoundException(AuthServiceException):
    """Raised when user is not found."""

    pass


class InvalidTokenException(AuthServiceException):
    """Raised when token is invalid or expired."""

    pass


class SMSFailedException(AuthServiceException):
    """Raised when SMS sending fails."""

    pass


class AuthService:
    """Service for authentication operations."""

    def __init__(self, db_session: AsyncSession, redis_client: Redis) -> None:
        """
        Initialize auth service.

        Args:
            db_session: AsyncSession for database operations.
            redis_client: Redis client for caching and OTP storage.
        """
        self.db = db_session
        self.redis = redis_client
        self.settings = get_settings()

    async def send_otp(self, phone: str) -> dict[str, int]:
        """
        Send OTP to user's phone number.

        Args:
            phone: Phone number to send OTP to.

        Returns:
            Dictionary with message and expiration time in seconds.

        Raises:
            SMSFailedException: If SMS sending fails.
        """
        # Generate OTP
        otp = generate_otp(self.settings.OTP_LENGTH)

        # Store OTP in Redis with TTL
        otp_key = f"otp:{phone}"
        ttl_seconds = self.settings.OTP_EXPIRE_MINUTES * 60

        self.redis.setex(otp_key, ttl_seconds, otp)
        logger.info(f"OTP generated for phone: {phone}")

        # Send OTP via SMS (mock implementation)
        try:
            await self._send_sms(phone, f"Your Ride2Go OTP: {otp}")
        except Exception as e:
            logger.error(f"Failed to send SMS to {phone}: {str(e)}")
            self.redis.delete(otp_key)
            raise SMSFailedException(f"Failed to send OTP: {str(e)}")

        return {"message": "OTP sent successfully", "expires_in": ttl_seconds}

    async def verify_otp(self, phone: str, otp: str) -> TokenResponse:
        """
        Verify OTP and create user session.

        Args:
            phone: Phone number to verify.
            otp: OTP code to verify.

        Returns:
            TokenResponse with access and refresh tokens.

        Raises:
            InvalidOTPException: If OTP is invalid or expired.
        """
        # Validate OTP from Redis
        otp_key = f"otp:{phone}"
        stored_otp = self.redis.get(otp_key)

        if not stored_otp or stored_otp.decode() != otp:
            logger.warning(f"Invalid OTP attempt for phone: {phone}")
            raise InvalidOTPException("Invalid or expired OTP")

        # Delete OTP after successful verification
        self.redis.delete(otp_key)

        # Get or create user
        user = await self._get_or_create_user(phone)

        # Mark user as verified
        user.is_verified = True
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)

        logger.info(f"OTP verified for user: {user.id}")

        # Create tokens
        access_token = create_access_token(subject=user.id, role=user.role.value)
        refresh_token = create_refresh_token(subject=user.id, role=user.role.value)

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=self.settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user=UserResponse.model_validate(user),
        )

    async def refresh_token(self, refresh_token: str) -> TokenResponse:
        """
        Refresh access token using refresh token.

        Args:
            refresh_token: Valid refresh token.

        Returns:
            TokenResponse with new access token.

        Raises:
            InvalidTokenException: If refresh token is invalid or expired.
        """
        # Decode refresh token
        token_data = decode_token(refresh_token)

        if not token_data or token_data.type != "refresh":
            logger.warning("Invalid refresh token")
            raise InvalidTokenException("Invalid or expired refresh token")

        # Get user from database
        user = await self._get_user_by_id(token_data.sub)

        if not user:
            logger.warning(f"User not found: {token_data.sub}")
            raise UserNotFoundException("User not found")

        # Create new access token
        access_token = create_access_token(subject=user.id, role=user.role.value)
        new_refresh_token = create_refresh_token(subject=user.id, role=user.role.value)

        logger.info(f"Token refreshed for user: {user.id}")

        return TokenResponse(
            access_token=access_token,
            refresh_token=new_refresh_token,
            expires_in=self.settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            user=UserResponse.model_validate(user),
        )

    async def get_current_user(self, token: str) -> User:
        """
        Get current user from token.

        Args:
            token: JWT token.

        Returns:
            User object.

        Raises:
            InvalidTokenException: If token is invalid.
            UserNotFoundException: If user not found.
        """
        token_data = decode_token(token)

        if not token_data:
            raise InvalidTokenException("Invalid or expired token")

        user = await self._get_user_by_id(token_data.sub)

        if not user:
            raise UserNotFoundException("User not found")

        if user.status == UserStatus.BANNED:
            raise InvalidTokenException("User account is banned")

        return user

    async def logout_user(self, user_id: str) -> None:
        """
        Logout user (invalidate tokens).

        Args:
            user_id: User ID to logout.
        """
        # Invalidate any stored user sessions in Redis
        logout_key = f"logout:{user_id}"
        self.redis.setex(logout_key, self.settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60, "1")
        logger.info(f"User logged out: {user_id}")

    async def _get_or_create_user(self, phone: str) -> User:
        """
        Get existing user or create new one.

        Args:
            phone: Phone number.

        Returns:
            User instance.
        """
        # Try to find existing user
        stmt = select(User).where(User.phone == phone)
        result = await self.db.execute(stmt)
        user = result.scalar_one_or_none()

        if user:
            return user

        # Create new user
        user = User(
            phone=phone,
            full_name="",
            role=UserRole.PASSENGER,
            status=UserStatus.ACTIVE,
        )
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)

        logger.info(f"New user created: {user.id} with phone: {phone}")

        return user

    async def _get_user_by_id(self, user_id: str) -> Optional[User]:
        """
        Get user by ID.

        Args:
            user_id: User ID.

        Returns:
            User instance or None.
        """
        stmt = select(User).where(User.id == user_id)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def _send_sms(self, phone: str, message: str) -> None:
        """
        Send SMS to phone number.

        Args:
            phone: Phone number.
            message: Message content.

        Raises:
            Exception: If SMS sending fails.
        """
        # Mock implementation - replace with actual SMS provider
        if not self.settings.SMS_API_KEY:
            logger.warning("SMS_API_KEY not configured, using mock SMS")
            logger.info(f"[MOCK SMS] To {phone}: {message}")
            return

        async with httpx.AsyncClient() as client:
            payload = {
                "phone": phone,
                "message": message,
                "sender": self.settings.SMS_FROM,
            }

            response = await client.post(
                f"{self.settings.SMS_API_URL}/send",
                json=payload,
                headers={"Authorization": f"Bearer {self.settings.SMS_API_KEY}"},
                timeout=10,
            )

            response.raise_for_status()
