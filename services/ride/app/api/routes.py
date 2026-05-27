"""API route handlers for rides."""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.schemas.ride import (
    CreateRideRequest,
    FareEstimateRequest,
    FareEstimateResponse,
    RideListResponse,
    RideResponse,
    UpdateRideStatusRequest,
)
from app.services.ride_service import (
    InvalidRideStatusTransitionException,
    RideNotFoundException,
    RideService,
    RideServiceException,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/rides", tags=["rides"])


@router.post(
    "",
    response_model=RideResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create Ride",
    description="Create a new ride request",
)
async def create_ride(
    request: CreateRideRequest,
    user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> RideResponse:
    """
    Create a new ride request.

    Args:
        request: Ride creation request.
        user: Current authenticated user.
        db: Database session.

    Returns:
        RideResponse with created ride details.
    """
    try:
        ride_service = RideService(db)
        ride = await ride_service.create_ride(
            passenger_id=user["user_id"],
            pickup_lat=request.pickup_lat,
            pickup_lng=request.pickup_lng,
            pickup_address=request.pickup_address,
            dropoff_lat=request.dropoff_lat,
            dropoff_lng=request.dropoff_lng,
            dropoff_address=request.dropoff_address,
            vehicle_type=request.vehicle_type,
            payment_method=request.payment_method,
        )

        return RideResponse.model_validate(ride)
    except Exception as e:
        logger.error(f"Error creating ride: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create ride",
        )


@router.get(
    "/{ride_id}",
    response_model=RideResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Ride",
    description="Get ride details",
)
async def get_ride(
    ride_id: str,
    user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> RideResponse:
    """
    Get ride details.

    Args:
        ride_id: Ride ID.
        user: Current authenticated user.
        db: Database session.

    Returns:
        RideResponse with ride details.
    """
    try:
        ride_service = RideService(db)
        ride = await ride_service.get_ride(ride_id, user["user_id"])
        return RideResponse.model_validate(ride)
    except RideNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except Exception as e:
        logger.error(f"Error getting ride: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get ride",
        )


@router.patch(
    "/{ride_id}/status",
    response_model=RideResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Ride Status",
    description="Update ride status",
)
async def update_ride_status(
    ride_id: str,
    request: UpdateRideStatusRequest,
    user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> RideResponse:
    """
    Update ride status.

    Args:
        ride_id: Ride ID.
        request: Status update request.
        user: Current authenticated user.
        db: Database session.

    Returns:
        RideResponse with updated ride.
    """
    try:
        ride_service = RideService(db)
        ride = await ride_service.get_ride(ride_id, user["user_id"])

        updated_ride = await ride_service.update_ride_status(
            ride_id=ride_id,
            new_status=request.status,
            otp_code=request.otp_code,
        )

        return RideResponse.model_validate(updated_ride)
    except InvalidRideStatusTransitionException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except RideNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except Exception as e:
        logger.error(f"Error updating ride status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update ride",
        )


@router.post(
    "/{ride_id}/cancel",
    response_model=RideResponse,
    status_code=status.HTTP_200_OK,
    summary="Cancel Ride",
    description="Cancel an active ride",
)
async def cancel_ride(
    ride_id: str,
    reason: Optional[str] = Query(None, description="Cancellation reason"),
    user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> RideResponse:
    """
    Cancel a ride.

    Args:
        ride_id: Ride ID.
        reason: Optional cancellation reason.
        user: Current authenticated user.
        db: Database session.

    Returns:
        RideResponse with cancelled ride.
    """
    try:
        ride_service = RideService(db)
        ride = await ride_service.get_ride(ride_id, user["user_id"])

        cancelled_ride = await ride_service.cancel_ride(
            ride_id=ride_id,
            reason=reason,
            cancelled_by="PASSENGER",
        )

        return RideResponse.model_validate(cancelled_ride)
    except RideServiceException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except RideNotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except Exception as e:
        logger.error(f"Error cancelling ride: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to cancel ride",
        )


@router.post(
    "/estimate",
    response_model=FareEstimateResponse,
    status_code=status.HTTP_200_OK,
    summary="Estimate Fare",
    description="Estimate fare for a route",
)
async def estimate_fare(
    request: FareEstimateRequest,
    user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> FareEstimateResponse:
    """
    Estimate fare for a route.

    Args:
        request: Fare estimate request.
        user: Current authenticated user.
        db: Database session.

    Returns:
        FareEstimateResponse with fare estimate.
    """
    try:
        ride_service = RideService(db)
        estimate = ride_service.estimate_fare(
            pickup_lat=request.pickup_lat,
            pickup_lng=request.pickup_lng,
            dropoff_lat=request.dropoff_lat,
            dropoff_lng=request.dropoff_lng,
            vehicle_type=request.vehicle_type,
        )
        return estimate
    except Exception as e:
        logger.error(f"Error estimating fare: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to estimate fare",
        )


@router.get(
    "",
    response_model=RideListResponse,
    status_code=status.HTTP_200_OK,
    summary="List Rides",
    description="List user's rides",
)
async def list_rides(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Page size"),
    status: Optional[str] = Query(None, description="Filter by status"),
    user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> RideListResponse:
    """
    List rides for current user.

    Args:
        page: Page number.
        page_size: Page size.
        status: Optional status filter.
        user: Current authenticated user.
        db: Database session.

    Returns:
        RideListResponse with paginated rides.
    """
    try:
        ride_service = RideService(db)
        rides, total = await ride_service.list_user_rides(
            user_id=user["user_id"],
            role=user.get("role", "PASSENGER"),
            page=page,
            page_size=page_size,
            status=status,
        )

        return RideListResponse(
            total=total,
            page=page,
            page_size=page_size,
            rides=[RideResponse.model_validate(ride) for ride in rides],
        )
    except Exception as e:
        logger.error(f"Error listing rides: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list rides",
        )
