"""
Pytest configuration and shared fixtures for auth service tests.

Test isolation strategy:
- Unit tests: mock all external deps (Redis, DB, SMS)
- Integration tests: use real containers via TestContainers
- Each test gets a fresh database transaction, rolled back after test
"""

from __future__ import annotations

import uuid
from typing import AsyncGenerator
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
import pytest_asyncio
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from app.main import create_app


# ── App fixture ────────────────────────────────────────────────────────────────

@pytest.fixture(scope="session")
def test_app() -> FastAPI:
    """Create test app instance (shared across all tests in session)."""
    return create_app()


@pytest_asyncio.fixture
async def client(test_app: FastAPI) -> AsyncGenerator[AsyncClient, None]:
    """HTTP client for endpoint testing."""
    async with AsyncClient(
        transport=ASGITransport(app=test_app),
        base_url="http://testserver",
    ) as ac:
        yield ac


# ── Mock fixtures ──────────────────────────────────────────────────────────────

@pytest.fixture
def mock_redis() -> MagicMock:
    """Mock Redis client that behaves like real Redis."""
    redis = MagicMock()
    redis.get = MagicMock(return_value=None)
    redis.set = MagicMock(return_value=True)
    redis.delete = MagicMock(return_value=1)
    redis.exists = MagicMock(return_value=False)
    redis.expire = MagicMock(return_value=True)
    redis.incr = MagicMock(return_value=1)
    redis.ping = MagicMock(return_value=True)
    return redis


@pytest.fixture
def valid_phone() -> str:
    return "+919876543210"


@pytest.fixture
def valid_otp() -> str:
    return "123456"


@pytest.fixture
def test_user_id() -> str:
    return str(uuid.uuid4())


# ── Auth data fixtures ─────────────────────────────────────────────────────────

@pytest.fixture
def passenger_payload(test_user_id: str) -> dict:
    return {
        "sub": test_user_id,
        "role": "passenger",
        "type": "access",
    }


@pytest.fixture
def driver_payload(test_user_id: str) -> dict:
    return {
        "sub": test_user_id,
        "role": "driver",
        "type": "access",
    }
