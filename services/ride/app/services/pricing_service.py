"""Pricing service for fare calculation."""

import logging
from dataclasses import dataclass
from typing import Optional

from app.core.config import get_settings
from app.models.ride import VehicleType

logger = logging.getLogger(__name__)


@dataclass
class FareBreakdown:
    """Fare breakdown details."""

    base_fare: float
    distance_charge: float
    time_charge: float
    surge_fee: float
    platform_fee: float
    total: float


class PricingService:
    """Service for calculating ride fares."""

    def __init__(self) -> None:
        """Initialize pricing service."""
        self.settings = get_settings()

    def calculate_fare(
        self,
        distance_km: float,
        duration_minutes: int,
        vehicle_type: str = "SEDAN",
        surge_multiplier: float = 1.0,
    ) -> FareBreakdown:
        """
        Calculate ride fare based on distance, duration, and vehicle type.

        Args:
            distance_km: Distance of ride in kilometers.
            duration_minutes: Duration of ride in minutes.
            vehicle_type: Type of vehicle (MINI, SEDAN, SUV, PREMIUM).
            surge_multiplier: Surge pricing multiplier.

        Returns:
            FareBreakdown with detailed fare calculation.
        """
        # Validate vehicle type
        try:
            vehicle = VehicleType(vehicle_type)
            vehicle_str = vehicle.value
        except ValueError:
            logger.warning(f"Invalid vehicle type: {vehicle_type}, using SEDAN")
            vehicle_str = "SEDAN"

        # Get base fare for vehicle type
        base_fare_key = f"BASE_FARE_{vehicle_str}"
        base_fares = {
            "MINI": self.settings.BASE_FARE_MINI,
            "SEDAN": self.settings.BASE_FARE_SEDAN,
            "SUV": self.settings.BASE_FARE_SUV,
            "PREMIUM": self.settings.BASE_FARE_PREMIUM,
        }
        base_fare = base_fares.get(vehicle_str, self.settings.BASE_FARE_SEDAN)

        # Calculate distance charge
        distance_rate = self.settings.DISTANCE_RATE_PER_KM.get(vehicle_str, 0.6)
        distance_charge = distance_km * distance_rate

        # Calculate time charge
        time_rate = self.settings.TIME_RATE_PER_MINUTE.get(vehicle_str, 0.12)
        time_charge = duration_minutes * time_rate

        # Apply surge multiplier
        subtotal = (base_fare + distance_charge + time_charge) * surge_multiplier
        surge_fee = subtotal - (base_fare + distance_charge + time_charge)

        # Calculate platform fee
        platform_fee = subtotal * self.settings.PLATFORM_FEE_PERCENTAGE

        # Calculate total
        total = subtotal + platform_fee

        breakdown = FareBreakdown(
            base_fare=round(base_fare, 2),
            distance_charge=round(distance_charge, 2),
            time_charge=round(time_charge, 2),
            surge_fee=round(surge_fee, 2),
            platform_fee=round(platform_fee, 2),
            total=round(total, 2),
        )

        logger.info(
            f"Fare calculated: {vehicle_str} {distance_km}km {duration_minutes}min surge={surge_multiplier} total={breakdown.total}"
        )

        return breakdown

    def estimate_fare(
        self,
        distance_km: float,
        duration_minutes: int,
        vehicle_type: str = "SEDAN",
    ) -> FareBreakdown:
        """
        Estimate fare without surge pricing.

        Args:
            distance_km: Estimated distance in kilometers.
            duration_minutes: Estimated duration in minutes.
            vehicle_type: Type of vehicle.

        Returns:
            FareBreakdown with estimated fare.
        """
        return self.calculate_fare(
            distance_km, duration_minutes, vehicle_type, surge_multiplier=1.0
        )

    def apply_surge_multiplier(
        self,
        base_breakdown: FareBreakdown,
        surge_multiplier: float,
    ) -> FareBreakdown:
        """
        Apply surge multiplier to existing breakdown.

        Args:
            base_breakdown: Original fare breakdown.
            surge_multiplier: Surge multiplier to apply.

        Returns:
            Updated FareBreakdown with surge applied.
        """
        base_subtotal = (
            base_breakdown.base_fare
            + base_breakdown.distance_charge
            + base_breakdown.time_charge
        )
        surge_fee = (base_subtotal * (surge_multiplier - 1.0))

        subtotal = base_subtotal + surge_fee
        platform_fee = subtotal * self.settings.PLATFORM_FEE_PERCENTAGE
        total = subtotal + platform_fee

        return FareBreakdown(
            base_fare=base_breakdown.base_fare,
            distance_charge=base_breakdown.distance_charge,
            time_charge=base_breakdown.time_charge,
            surge_fee=round(surge_fee, 2),
            platform_fee=round(platform_fee, 2),
            total=round(total, 2),
        )
