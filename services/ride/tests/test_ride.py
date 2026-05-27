"""Tests for ride service endpoints."""

import pytest
from fastapi import status
from httpx import AsyncClient

from app.main import create_app


@pytest.fixture
async def client():
    """Create test client."""
    app = create_app()
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac


@pytest.fixture
def mock_user_token():
    """Mock user token for authentication."""
    return "Bearer mock-jwt-token"


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient) -> None:
    """Test health check endpoint."""
    response = await client.get("/health")
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["status"] == "healthy"


@pytest.mark.asyncio
async def test_root_endpoint(client: AsyncClient) -> None:
    """Test root endpoint."""
    response = await client.get("/")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "service" in data
    assert "version" in data


@pytest.mark.asyncio
async def test_create_ride_without_token(client: AsyncClient) -> None:
    """Test creating ride without authentication."""
    response = await client.post(
        "/rides",
        json={
            "pickup_lat": 40.7128,
            "pickup_lng": -74.0060,
            "pickup_address": "123 Main St",
            "dropoff_lat": 40.7580,
            "dropoff_lng": -73.9855,
            "dropoff_address": "Times Square",
        },
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.asyncio
async def test_create_ride_invalid_coordinates(client: AsyncClient) -> None:
    """Test creating ride with invalid coordinates."""
    response = await client.post(
        "/rides",
        headers={"Authorization": "Bearer mock-token"},
        json={
            "pickup_lat": "invalid",
            "pickup_lng": -74.0060,
            "pickup_address": "123 Main St",
            "dropoff_lat": 40.7580,
            "dropoff_lng": -73.9855,
            "dropoff_address": "Times Square",
        },
    )
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY


@pytest.mark.asyncio
async def test_get_ride_not_found(client: AsyncClient) -> None:
    """Test getting non-existent ride."""
    response = await client.get(
        "/rides/non-existent-id",
        headers={"Authorization": "Bearer mock-token"},
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.asyncio
async def test_estimate_fare_without_token(client: AsyncClient) -> None:
    """Test fare estimation without authentication."""
    response = await client.post(
        "/rides/estimate",
        json={
            "pickup_lat": 40.7128,
            "pickup_lng": -74.0060,
            "dropoff_lat": 40.7580,
            "dropoff_lng": -73.9855,
        },
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.asyncio
async def test_list_rides_without_token(client: AsyncClient) -> None:
    """Test listing rides without authentication."""
    response = await client.get("/rides")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.asyncio
async def test_cancel_ride_not_found(client: AsyncClient) -> None:
    """Test cancelling non-existent ride."""
    response = await client.post(
        "/rides/non-existent-id/cancel",
        headers={"Authorization": "Bearer mock-token"},
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.asyncio
async def test_update_ride_status_without_token(client: AsyncClient) -> None:
    """Test updating ride status without authentication."""
    response = await client.patch(
        "/rides/some-id/status",
        json={"status": "IN_PROGRESS"},
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.asyncio
async def test_create_ride_response_structure() -> None:
    """Test create ride response structure."""
    # This would require a working database and authentication
    # Marking as stub for now
    pass


@pytest.mark.asyncio
async def test_fare_estimate_response_structure() -> None:
    """Test fare estimate response structure."""
    # This would require a working service
    # Marking as stub for now
    pass


@pytest.mark.asyncio
async def test_list_rides_pagination() -> None:
    """Test ride listing pagination."""
    # This would require a working database and authentication
    # Marking as stub for now
    pass
