"""FastAPI dependencies for injection."""

import logging
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.user import User, UserRole, UserStatus
from app.services.auth_service import AuthService, InvalidTokenException, UserNotFoundException

logger = logging.getLogger(__name__)

security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    Get current authenticated user from JWT token.

    Args:
        credentials: Bearer token from Authorization header.
        db: Database session.

    Returns:
        Current user.

    Raises:
        HTTPException: If token is invalid or missing.
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication credentials",
        )

    try:
        auth_service = AuthService(db, None)  # type: ignore
        user = await auth_service.get_current_user(credentials.credentials)
        return user
    except (InvalidTokenException, UserNotFoundException) as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
        )


async def get_current_active_user(
    user: User = Depends(get_current_user),
) -> User:
    """
    Get current active user.

    Args:
        user: Current user.

    Returns:
        Active user.

    Raises:
        HTTPException: If user is not active.
    """
    if user.status != UserStatus.ACTIVE:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"User account is {user.status.value}",
        )

    return user


def require_role(*roles: UserRole):
    """
    Dependency factory for role-based access control.

    Args:
        *roles: Required user roles.

    Returns:
        Async dependency function.
    """

    async def check_role(user: User = Depends(get_current_active_user)) -> User:
        """Check if user has required role."""
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return user

    return check_role


async def get_db_session() -> AsyncSession:
    """
    Get database session.

    Yields:
        AsyncSession instance.
    """
    async for session in get_db():
        yield session
