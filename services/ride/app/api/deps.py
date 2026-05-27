"""FastAPI dependencies for injection."""

import logging

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

logger = logging.getLogger(__name__)

security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    """
    Get current user from JWT token.

    In production, this would validate the token with the auth service.

    Args:
        credentials: Bearer token from Authorization header.

    Returns:
        User information dictionary.

    Raises:
        HTTPException: If token is invalid or missing.
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication credentials",
        )

    # Mock: In production, validate token with auth service
    # For now, accept any token and extract user info
    # This would normally call the auth service to validate and decode the token

    user_info = {
        "user_id": "mock-user-id",
        "role": "PASSENGER",
        "token": credentials.credentials,
    }

    return user_info


async def get_db_session() -> AsyncSession:
    """
    Get database session.

    Yields:
        AsyncSession instance.
    """
    async for session in get_db():
        yield session
