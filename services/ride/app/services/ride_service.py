"""Ride service for managing ride lifecycle."""

import logging
import math
import random
from enum import Enum
from typing import Optional

from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models.ride import Ride, RideStatus, VehicleType
from app.schemas.ride import FareEstimateResponse
from app.services.pricing_service import PricingService

logger = logging.getLogger(__name__)


class RideServiceException(Exception):
    """Base exception for ride service."""

    pass


class InvalidRideStatusTransitionException(RideServiceException):
    """Raised when ride status transition is invalid."""

    pass


class RideNotFoundException(RideServiceException):
    """Raised when ride is not found."""

    pass


class RideStateMachine:
    """State machine for ride status transitions."""

    # Valid transitions
    VALID_TRANSITIONS = {
        RideStatus.REQUESTED: [RideStatus.MATCHING, RideStatus.CANCELLED],
        RideStatus.MATCHING: [RideStatus.ASSIGNED, RideStatus.CANCELLED],
        RideStatus.ASSIGNED: [RideStatus.DRIVER_ARRIVED, RideStatus.CANCELLED],
        RideStatus.DRIVER_ARRIVED: [RideStatus.OTP_VERIFIED, RideStatus.CANCELLED],
        RideStatus.OTP_VERIFIED: [RideStatus.IN_PROGRESS, RideStatus.CANCELLED],
        RideStatus.IN_PROGRESS: [RideStatus.COMPLETED, RideStatus.CANCELLED],
        RideStatus.COMPLETED: [],
        RideStatus.CANCELLED: [],
    }

    @staticmethod
    def can_transition(from_status: RideStatus, to_status: RideStatus) -> bool:
        """
        Check if status transition is valid.

        Args:
            from_status: Current status.
            to_status: Target status.

        Returns:
            True if transition is valid.
        """
        return to_status in RideStateMachine.VALID_TRANSITIONS.get(from_status, [])


class RideService:
    """Service for ride operations."""

    def __init__(self, db_session: AsyncSession) -> None:
        """
        Initialize ride service.

        Args:
            db_session: AsyncSession for database operations.
        """
        self.db = db_session
        self.settings = get_settings()
        self.pricing_service = PricingService()

    async def create_ride(
        self,
        passenger_id: str,
        pickup_lat: float,
        pickup_lng: float,
        pickup_address: str,
        dropoff_lat: float,
        dropoff_lng: float,
        dropoff_address: str,
        vehicle_type: str = "SEDAN",
        payment_method: Optional[str] = None,
    ) -> Ride:
        """
        Create a new ride request.

        Args:
            passenger_id: ID of requesting passenger.
            pickup_lat: Pickup latitude.
            pickup_lng: Pickup longitude.
            pickup_address: Pickup address.
            dropoff_lat: Dropoff latitude.
            dropoff_lng: Dropoff longitude.
            dropoff_address: Dropoff address.
            vehicle_type: Type of vehicle.
            payment_method: Payment method.

        Returns:
            Created Ride instance.
        """
        # Estimate distance and duration (mock)
        distance_km = self._estimate_distance(pickup_lat, pickup_lng, dropoff_lat, dropoff_lng)
        duration_minutes = self._estimate_duration(distance_km)

        # Calculate estimated fare
        fare_breakdown = self.pricing_service.estimate_fare(
            distance_km, duration_minutes, vehicle_type
        )

        # Create ride
        ride = Ride(
            passenger_id=passenger_id,
            pickup_lat=pickup_lat,
            pickup_lng=pickup_lng,
            pickup_address=pickup_address,
            dropoff_lat=dropoff_lat,
            dropoff_lng=dropoff_lng,
            dropoff_address=dropoff_address,
            vehicle_type=VehicleType(vehicle_type),
            estimated_fare=fare_breakdown.total,
            distance_km=distance_km,
            duration_minutes=duration_minutes,
            payment_method=payment_method,
            status=RideStatus.REQUESTED,
        )

        self.db.add(ride)
        await self.db.commit()
        await self.db.refresh(ride)

        logger.info(f"Ride created: {ride.id} by passenger: {passenger_id}")

        return ride

    async def get_ride(self, ride_id: str, user_id: Optional[str] = None) -> Ride:
        """
        Get ride by ID.

        Args:
            ride_id: Ride ID.
            user_id: Optional user ID for authorization check.

        Returns:
            Ride instance.

        Raises:
            RideNotFoundException: If ride not found.
        """
        stmt = select(Ride).where(Ride.id == ride_id)
        result = await self.db.execute(stmt)
        ride = result.scalar_one_or_none()

        if not ride:
            raise RideNotFoundException(f"Ride not found: {ride_id}")

        if user_id and ride.passenger_id != user_id and ride.driver_id != user_id:
            raise RideNotFoundException("Ride not found")

        return ride

    async def list_user_rides(
        self,
        user_id: str,
        role: str = "PASSENGER",
        page: int = 1,
        page_size: int = 10,
        status: Optional[str] = None,
    ) -> tuple[list[Ride], int]:
        """
        List rides for user.

        Args:
            user_id: User ID.
            role: User role (PASSENGER or DRIVER).
            page: Page number.
            page_size: Page size.
            status: Optional status filter.

        Returns:
            Tuple of (rides list, total count).
        """
        if role == "DRIVER":
            stmt = select(Ride).where(Ride.driver_id == user_id)
        else:
            stmt = select(Ride).where(Ride.passenger_id == user_id)

        if status:
            stmt = stmt.where(Ride.status == RideStatus(status))

        # Get total count
        count_stmt = select(Ride).where(
            Ride.driver_id == user_id if role == "DRIVER" else Ride.passenger_id == user_id
        )
        count_result = await self.db.execute(
            select(Ride).from_statement(count_stmt.statement).statement
        )
        total = len(count_result.scalars().all())

        # Get paginated results
        stmt = stmt.offset((page - 1) * page_size).limit(page_size).order_by(Ride.created_at.desc())
        result = await self.db.execute(stmt)
        rides = result.scalars().all()

        logger.info(f"Listed {len(rides)} rides for user: {user_id}")

        return rides, total

    async def update_ride_status(
        self,
        ride_id: str,
        new_status: str,
        driver_id: Optional[str] = None,
        otp_code: Optional[str] = None,
    ) -> Ride:
        """
        Update ride status with state machine validation.

        Args:
            ride_id: Ride ID.
            new_status: New status.
            driver_id: Driver ID for assignment.
            otp_code: OTP code for verification.

        Returns:
            Updated Ride instance.

        Raises:
            InvalidRideStatusTransitionException: If transition is invalid.
            RideNotFoundException: If ride not found.
        """
        ride = await self.get_ride(ride_id)

        new_status_enum = RideStatus(new_status)

        # Validate transition
        if not RideStateMachine.can_transition(ride.status, new_status_enum):
            raise InvalidRideStatusTransitionException(
                f"Cannot transition from {ride.status} to {new_status_enum}"
            )

        # Handle specific status changes
        if new_status_enum == RideStatus.MATCHING:
            ride.status = RideStatus.MATCHING

        elif new_status_enum == RideStatus.ASSIGNED:
            if not driver_id:
                raise ValueError("driver_id required for ASSIGNED status")
            ride.driver_id = driver_id
            ride.status = RideStatus.ASSIGNED

        elif new_status_enum == RideStatus.OTP_VERIFIED:
            if not otp_code or otp_code != ride.otp_code:
                raise ValueError("Invalid OTP code")
            ride.status = RideStatus.OTP_VERIFIED

        elif new_status_enum == RideStatus.COMPLETED:
            ride.status = RideStatus.COMPLETED
            ride.completed_at = ride.updated_at

        elif new_status_enum == RideStatus.CANCELLED:
            ride.status = RideStatus.CANCELLED

        else:
            ride.status = new_status_enum

        self.db.add(ride)
        await self.db.commit()
        await self.db.refresh(ride)

        logger.info(f"Ride {ride_id} status updated to {new_status}")

        return ride

    async def cancel_ride(
        self,
        ride_id: str,
        reason: Optional[str] = None,
        cancelled_by: str = "PASSENGER",
    ) -> Ride:
        """
        Cancel a ride.

        Args:
            ride_id: Ride ID.
            reason: Cancellation reason.
            cancelled_by: Who cancelled (PASSENGER, DRIVER, SYSTEM).

        Returns:
            Cancelled Ride instance.
        """
        ride = await self.get_ride(ride_id)

        if ride.status == RideStatus.COMPLETED:
            raise RideServiceException("Cannot cancel completed ride")

        if ride.status == RideStatus.CANCELLED:
            raise RideServiceException("Ride already cancelled")

        ride.status = RideStatus.CANCELLED
        ride.cancellation_reason = reason
        ride.cancelled_by = cancelled_by

        self.db.add(ride)
        await self.db.commit()
        await self.db.refresh(ride)

        logger.info(f"Ride cancelled: {ride_id} by {cancelled_by}")

        return ride

    async def find_matching_driver(self, ride: Ride) -> Optional[str]:
        """
        Find matching driver for ride (mock implementation).

        Args:
            ride: Ride instance.

        Returns:
            Driver ID if found, None otherwise.
        """
        # Mock implementation: randomly select a driver
        # In production, use proper geo-spatial matching and driver availability
        logger.info(
            f"Searching for driver for ride {ride.id} at {ride.pickup_lat}, {ride.pickup_lng}"
        )

        # Simulate finding a driver
        driver_id = f"driver_{random.randint(1000, 9999)}"
        logger.info(f"Driver found: {driver_id}")

        return driver_id

    def estimate_fare(
        self,
        pickup_lat: float,
        pickup_lng: float,
        dropoff_lat: float,
        dropoff_lng: float,
        vehicle_type: str = "SEDAN",
    ) -> FareEstimateResponse:
        """
        Estimate fare for a route.

        Args:
            pickup_lat: Pickup latitude.
            pickup_lng: Pickup longitude.
            dropoff_lat: Dropoff latitude.
            dropoff_lng: Dropoff longitude.
            vehicle_type: Vehicle type.

        Returns:
            FareEstimateResponse with estimated fare.
        """
        distance_km = self._estimate_distance(pickup_lat, pickup_lng, dropoff_lat, dropoff_lng)
        duration_minutes = self._estimate_duration(distance_km)

        breakdown = self.pricing_service.estimate_fare(
            distance_km, duration_minutes, vehicle_type
        )

        return FareEstimateResponse(
            fare=breakdown.total,
            distance_km=distance_km,
            duration_minutes=duration_minutes,
            breakdown={
                "base_fare": breakdown.base_fare,
                "distance_charge": breakdown.distance_charge,
                "time_charge": breakdown.time_charge,
                "surge_fee": breakdown.surge_fee,
                "platform_fee": breakdown.platform_fee,
                "total": breakdown.total,
            },
        )

    @staticmethod
    def _estimate_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
        """
        Estimate distance between two coordinates using Haversine formula.

        Args:
            lat1: Starting latitude.
            lng1: Starting longitude.
            lat2: Ending latitude.
            lng2: Ending longitude.

        Returns:
            Distance in kilometers.
        """
        R = 6371  # Earth's radius in kilometers

        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        dlat = math.radians(lat2 - lat1)
        dlng = math.radians(lng2 - lng1)

        a = math.sin(dlat / 2) ** 2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(
            dlng / 2
        ) ** 2
        c = 2 * math.asin(math.sqrt(a))

        return R * c

    @staticmethod
    def _estimate_duration(distance_km: float) -> int:
        """
        Estimate ride duration based on distance.

        Args:
            distance_km: Distance in kilometers.

        Returns:
            Estimated duration in minutes.
        """
        # Mock estimation: ~2.5 minutes per km
        return max(5, int(distance_km * 2.5))
