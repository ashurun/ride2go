"""API route handlers for authentication."""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from redis import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_active_user, get_db_session
from app.models.user import User
from app.schemas.auth import (
    OTPSendRequest,
    OTPSendResponse,
    OTPVerifyRequest,
    RefreshTokenRequest,
    TokenResponse,
    UpdateUserRequest,
    UserResponse,
)
from app.services.auth_service import (
    AuthService,
    InvalidOTPException,
    SMSFailedException,
    UserNotFoundException,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["auth"])


def get_redis_client() -> Redis:  # type: ignore
    """
    Get Redis client.

    Returns:
        Redis client.
    """
    # This will be injected from main.py
    return Redis.from_url("redis://localhost:6379/0")  # type: ignore


@router.post(
    "/otp/send",
    response_model=OTPSendResponse,
    status_code=status.HTTP_200_OK,
    summary="Send OTP",
    description="Send one-time password to user's phone number",
)
async def send_otp(
    request: OTPSendRequest,
    db: AsyncSession = Depends(get_db_session),
    redis_client: Redis = Depends(get_redis_client),
) -> OTPSendResponse:
    """
    Send OTP to phone number.

    Args:
        request: OTP send request with phone number.
        db: Database session.
        redis_client: Redis client.

    Returns:
        OTPSendResponse with message and expiration time.
    """
    try:
        auth_service = AuthService(db, redis_client)
        result = await auth_service.send_otp(request.phone)
        return OTPSendResponse(**result)
    except SMSFailedException as e:
        logger.error(f"SMS sending failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to send OTP",
        )
    except Exception as e:
        logger.error(f"Error sending OTP: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


@router.post(
    "/otp/verify",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Verify OTP",
    description="Verify OTP and get authentication tokens",
)
async def verify_otp(
    request: OTPVerifyRequest,
    db: AsyncSession = Depends(get_db_session),
    redis_client: Redis = Depends(get_redis_client),
) -> TokenResponse:
    """
    Verify OTP and return authentication tokens.

    Args:
        request: OTP verification request.
        db: Database session.
        redis_client: Redis client.

    Returns:
        TokenResponse with access and refresh tokens.
    """
    try:
        auth_service = AuthService(db, redis_client)
        token_response = await auth_service.verify_otp(request.phone, request.otp)
        return token_response
    except InvalidOTPException as e:
        logger.warning(f"Invalid OTP: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired OTP",
        )
    except Exception as e:
        logger.error(f"Error verifying OTP: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )


@router.post(
    "/token/refresh",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Refresh Token",
    description="Get new access token using refresh token",
)
async def refresh_token(
    request: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db_session),
    redis_client: Redis = Depends(get_redis_client),
) -> TokenResponse:
    """
    Refresh access token.

    Args:
        request: Refresh token request.
        db: Database session.
        redis_client: Redis client.

    Returns:
        TokenResponse with new access token.
    """
    try:
        auth_service = AuthService(db, redis_client)
        token_response = await auth_service.refresh_token(request.refresh_token)
        return token_response
    except Exception as e:
        logger.warning(f"Token refresh failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Current User",
    description="Get current authenticated user information",
)
async def get_me(user: User = Depends(get_current_active_user)) -> UserResponse:
    """
    Get current user information.

    Args:
        user: Current authenticated user.

    Returns:
        UserResponse with user information.
    """
    return UserResponse.model_validate(user)


@router.put(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Current User",
    description="Update current user profile information",
)
async def update_me(
    request: UpdateUserRequest,
    user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db_session),
) -> UserResponse:
    """
    Update current user information.

    Args:
        request: Update user request.
        user: Current authenticated user.
        db: Database session.

    Returns:
        Updated UserResponse.
    """
    try:
        # Update user fields
        if request.full_name is not None:
            user.full_name = request.full_name
        if request.email is not None:
            user.email = request.email
        if request.avatar_url is not None:
            user.avatar_url = request.avatar_url

        db.add(user)
        await db.commit()
        await db.refresh(user)

        logger.info(f"User profile updated: {user.id}")

        return UserResponse.model_validate(user)
    except Exception as e:
        logger.error(f"Error updating user: {str(e)}")
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user profile",
        )


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Logout",
    description="Logout current user",
)
async def logout(
    user: User = Depends(get_current_active_user),
    redis_client: Redis = Depends(get_redis_client),
) -> dict[str, str]:
    """
    Logout user.

    Args:
        user: Current authenticated user.
        redis_client: Redis client.

    Returns:
        Success message.
    """
    try:
        # Invalidate tokens
        logout_key = f"logout:{user.id}"
        redis_client.setex(logout_key, 900, "1")
        logger.info(f"User logged out: {user.id}")
        return {"message": "Logged out successfully"}
    except Exception as e:
        logger.error(f"Error during logout: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Logout failed",
        )
