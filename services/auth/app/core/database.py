"""Database configuration and session management."""

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings

logger = logging.getLogger(__name__)


class DatabaseManager:
    """Manages database engine and session creation."""

    _engine = None
    _async_session_maker = None

    @classmethod
    def initialize(cls) -> None:
        """Initialize database engine and session factory."""
        settings = get_settings()

        cls._engine = create_async_engine(
            settings.DATABASE_URL,
            echo=settings.DEBUG,
            pool_size=settings.DB_POOL_SIZE,
            max_overflow=settings.DB_MAX_OVERFLOW,
            pool_recycle=settings.DB_POOL_RECYCLE,
            pool_pre_ping=True,
        )

        cls._async_session_maker = async_sessionmaker(
            cls._engine,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )

        logger.info("Database engine initialized")

    @classmethod
    async def close(cls) -> None:
        """Close database connections."""
        if cls._engine:
            await cls._engine.dispose()
            logger.info("Database connections closed")

    @classmethod
    @asynccontextmanager
    async def get_session(cls) -> AsyncGenerator[AsyncSession, None]:
        """
        Get an async database session.

        Yields:
            AsyncSession instance.
        """
        if cls._async_session_maker is None:
            cls.initialize()

        async with cls._async_session_maker() as session:
            yield session

    @classmethod
    async def get_session_direct(cls) -> AsyncSession:
        """
        Get a direct async database session.

        Returns:
            AsyncSession instance.
        """
        if cls._async_session_maker is None:
            cls.initialize()

        return cls._async_session_maker()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency for getting database session in FastAPI routes.

    Yields:
        AsyncSession instance.
    """
    async with DatabaseManager.get_session() as session:
        yield session
