"""Ride model definition."""

from datetime import datetime, timezone
from enum import Enum
from typing import Optional
from uuid import uuid4

from sqlalchemy import DateTime, Enum as SQLEnum, Float, Index, String, Text, Integer
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """Base class for all models."""

    pass


class RideStatus(str, Enum):
    """Ride status enumeration."""

    REQUESTED = "REQUESTED"
    MATCHING = "MATCHING"
    ASSIGNED = "ASSIGNED"
    DRIVER_ARRIVED = "DRIVER_ARRIVED"
    OTP_VERIFIED = "OTP_VERIFIED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class VehicleType(str, Enum):
    """Vehicle type enumeration."""

    MINI = "MINI"
    SEDAN = "SEDAN"
    SUV = "SUV"
    PREMIUM = "PREMIUM"


class Ride(Base):
    """Ride model representing a ride request and its lifecycle."""

    __tablename__ = "rides"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    passenger_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    driver_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)

    # Status tracking
    status: Mapped[RideStatus] = mapped_column(
        SQLEnum(RideStatus), default=RideStatus.REQUESTED, nullable=False, index=True
    )

    # Location information
    pickup_lat: Mapped[float] = mapped_column(Float, nullable=False)
    pickup_lng: Mapped[float] = mapped_column(Float, nullable=False)
    pickup_address: Mapped[str] = mapped_column(String(500), nullable=False)

    dropoff_lat: Mapped[float] = mapped_column(Float, nullable=False)
    dropoff_lng: Mapped[float] = mapped_column(Float, nullable=False)
    dropoff_address: Mapped[str] = mapped_column(String(500), nullable=False)

    # Ride details
    vehicle_type: Mapped[VehicleType] = mapped_column(
        SQLEnum(VehicleType), default=VehicleType.SEDAN, nullable=False
    )

    # Pricing information
    estimated_fare: Mapped[float] = mapped_column(Float, nullable=False)
    actual_fare: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    distance_km: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    duration_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    # OTP verification
    otp_code: Mapped[Optional[str]] = mapped_column(String(6), nullable=True)

    # Cancellation details
    cancellation_reason: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    cancelled_by: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)  # PASSENGER/DRIVER/SYSTEM

    # Payment method
    payment_method: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Indexes
    __table_args__ = (
        Index("ix_rides_passenger_id", "passenger_id"),
        Index("ix_rides_driver_id", "driver_id"),
        Index("ix_rides_status", "status"),
        Index("ix_rides_created_at", "created_at"),
        Index("ix_rides_passenger_status", "passenger_id", "status"),
        Index("ix_rides_driver_status", "driver_id", "status"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<Ride(id={self.id}, passenger_id={self.passenger_id}, driver_id={self.driver_id}, status={self.status})>"
