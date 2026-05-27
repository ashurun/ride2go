"""Ride related Pydantic schemas."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class LocationInfo(BaseModel):
    """Location information."""

    lat: float = Field(..., description="Latitude")
    lng: float = Field(..., description="Longitude")
    address: str = Field(..., description="Address")


class CreateRideRequest(BaseModel):
    """Request schema for creating a ride."""

    pickup_lat: float = Field(..., description="Pickup latitude")
    pickup_lng: float = Field(..., description="Pickup longitude")
    pickup_address: str = Field(..., description="Pickup address")

    dropoff_lat: float = Field(..., description="Dropoff latitude")
    dropoff_lng: float = Field(..., description="Dropoff longitude")
    dropoff_address: str = Field(..., description="Dropoff address")

    vehicle_type: str = Field(default="SEDAN", description="Vehicle type: MINI, SEDAN, SUV, PREMIUM")
    payment_method: Optional[str] = Field(None, description="Payment method")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "pickup_lat": 40.7128,
                "pickup_lng": -74.0060,
                "pickup_address": "123 Main St, New York, NY",
                "dropoff_lat": 40.7580,
                "dropoff_lng": -73.9855,
                "dropoff_address": "Times Square, New York, NY",
                "vehicle_type": "SEDAN",
                "payment_method": "CASH",
            }
        }


class DriverInfo(BaseModel):
    """Driver information in ride response."""

    id: str = Field(..., description="Driver ID")
    full_name: str = Field(..., description="Driver name")
    phone: str = Field(..., description="Driver phone")
    avatar_url: Optional[str] = Field(None, description="Driver avatar URL")
    rating: Optional[float] = Field(None, description="Driver rating")

    class Config:
        """Pydantic config."""

        from_attributes = True


class RideResponse(BaseModel):
    """Response schema for ride information."""

    id: str = Field(..., description="Ride ID")
    passenger_id: str = Field(..., description="Passenger ID")
    driver_id: Optional[str] = Field(None, description="Driver ID")
    driver: Optional[DriverInfo] = Field(None, description="Driver information")

    status: str = Field(..., description="Ride status")

    pickup_lat: float = Field(..., description="Pickup latitude")
    pickup_lng: float = Field(..., description="Pickup longitude")
    pickup_address: str = Field(..., description="Pickup address")

    dropoff_lat: float = Field(..., description="Dropoff latitude")
    dropoff_lng: float = Field(..., description="Dropoff longitude")
    dropoff_address: str = Field(..., description="Dropoff address")

    vehicle_type: str = Field(..., description="Vehicle type")

    estimated_fare: float = Field(..., description="Estimated fare")
    actual_fare: Optional[float] = Field(None, description="Actual fare")
    distance_km: Optional[float] = Field(None, description="Distance in km")
    duration_minutes: Optional[int] = Field(None, description="Duration in minutes")

    otp_code: Optional[str] = Field(None, description="OTP code for driver verification")
    payment_method: Optional[str] = Field(None, description="Payment method")

    cancellation_reason: Optional[str] = Field(None, description="Cancellation reason")
    cancelled_by: Optional[str] = Field(None, description="Cancelled by (PASSENGER/DRIVER/SYSTEM)")

    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")
    completed_at: Optional[datetime] = Field(None, description="Completion timestamp")

    class Config:
        """Pydantic config."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "passenger_id": "550e8400-e29b-41d4-a716-446655440001",
                "driver_id": "550e8400-e29b-41d4-a716-446655440002",
                "driver": {
                    "id": "550e8400-e29b-41d4-a716-446655440002",
                    "full_name": "John Driver",
                    "phone": "+1234567890",
                    "avatar_url": None,
                    "rating": 4.8,
                },
                "status": "IN_PROGRESS",
                "pickup_lat": 40.7128,
                "pickup_lng": -74.0060,
                "pickup_address": "123 Main St, New York, NY",
                "dropoff_lat": 40.7580,
                "dropoff_lng": -73.9855,
                "dropoff_address": "Times Square, New York, NY",
                "vehicle_type": "SEDAN",
                "estimated_fare": 12.50,
                "actual_fare": None,
                "distance_km": 2.5,
                "duration_minutes": None,
                "otp_code": None,
                "payment_method": "CASH",
                "cancellation_reason": None,
                "cancelled_by": None,
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
                "completed_at": None,
            }
        }


class FareBreakdown(BaseModel):
    """Fare breakdown details."""

    base_fare: float = Field(..., description="Base fare")
    distance_charge: float = Field(..., description="Distance charge")
    time_charge: float = Field(..., description="Time charge")
    surge_fee: float = Field(..., description="Surge fee")
    platform_fee: float = Field(..., description="Platform fee")
    total: float = Field(..., description="Total fare")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "base_fare": 2.50,
                "distance_charge": 1.50,
                "time_charge": 0.50,
                "surge_fee": 0.00,
                "platform_fee": 0.48,
                "total": 5.48,
            }
        }


class FareEstimateRequest(BaseModel):
    """Request schema for fare estimation."""

    pickup_lat: float = Field(..., description="Pickup latitude")
    pickup_lng: float = Field(..., description="Pickup longitude")
    dropoff_lat: float = Field(..., description="Dropoff latitude")
    dropoff_lng: float = Field(..., description="Dropoff longitude")
    vehicle_type: str = Field(default="SEDAN", description="Vehicle type")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "pickup_lat": 40.7128,
                "pickup_lng": -74.0060,
                "dropoff_lat": 40.7580,
                "dropoff_lng": -73.9855,
                "vehicle_type": "SEDAN",
            }
        }


class FareEstimateResponse(BaseModel):
    """Response schema for fare estimation."""

    fare: float = Field(..., description="Estimated fare")
    distance_km: float = Field(..., description="Estimated distance")
    duration_minutes: int = Field(..., description="Estimated duration")
    breakdown: FareBreakdown = Field(..., description="Fare breakdown")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "fare": 12.50,
                "distance_km": 2.5,
                "duration_minutes": 10,
                "breakdown": {
                    "base_fare": 2.50,
                    "distance_charge": 1.50,
                    "time_charge": 1.00,
                    "surge_fee": 0.00,
                    "platform_fee": 7.50,
                    "total": 12.50,
                },
            }
        }


class UpdateRideStatusRequest(BaseModel):
    """Request schema for updating ride status."""

    status: str = Field(..., description="New ride status")
    otp_code: Optional[str] = Field(None, description="OTP code for verification")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "status": "IN_PROGRESS",
                "otp_code": None,
            }
        }


class RideListResponse(BaseModel):
    """Response schema for ride list."""

    total: int = Field(..., description="Total number of rides")
    page: int = Field(..., description="Current page")
    page_size: int = Field(..., description="Page size")
    rides: list[RideResponse] = Field(..., description="List of rides")

    class Config:
        """Pydantic config."""

        from_attributes = True
