"""Authentication related Pydantic schemas."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class OTPSendRequest(BaseModel):
    """Request schema for sending OTP."""

    phone: str = Field(..., min_length=10, max_length=20, description="Phone number")

    class Config:
        """Pydantic config."""

        json_schema_extra = {"example": {"phone": "+1234567890"}}


class OTPSendResponse(BaseModel):
    """Response schema for OTP send."""

    message: str = Field(..., description="Success message")
    expires_in: int = Field(..., description="OTP expiration time in seconds")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "message": "OTP sent successfully",
                "expires_in": 300,
            }
        }


class OTPVerifyRequest(BaseModel):
    """Request schema for OTP verification."""

    phone: str = Field(..., min_length=10, max_length=20, description="Phone number")
    otp: str = Field(..., min_length=6, max_length=6, description="6-digit OTP")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "phone": "+1234567890",
                "otp": "123456",
            }
        }


class TokenResponse(BaseModel):
    """Response schema for token response."""

    access_token: str = Field(..., description="JWT access token")
    refresh_token: str = Field(..., description="JWT refresh token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: int = Field(..., description="Access token expiration in seconds")
    user: Optional["UserResponse"] = Field(None, description="User information")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "token_type": "bearer",
                "expires_in": 900,
                "user": {
                    "id": "uuid",
                    "phone": "+1234567890",
                    "email": "user@example.com",
                    "full_name": "John Doe",
                    "avatar_url": None,
                    "role": "PASSENGER",
                    "created_at": "2024-01-01T00:00:00Z",
                },
            }
        }


class RefreshTokenRequest(BaseModel):
    """Request schema for token refresh."""

    refresh_token: str = Field(..., description="Refresh token")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            }
        }


class UserResponse(BaseModel):
    """Response schema for user information."""

    id: str = Field(..., description="User ID")
    phone: str = Field(..., description="Phone number")
    email: Optional[str] = Field(None, description="Email address")
    full_name: str = Field(..., description="Full name")
    avatar_url: Optional[str] = Field(None, description="Avatar URL")
    role: str = Field(..., description="User role")
    status: str = Field(..., description="User status")
    is_verified: bool = Field(..., description="Is user verified")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic config."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "phone": "+1234567890",
                "email": "user@example.com",
                "full_name": "John Doe",
                "avatar_url": None,
                "role": "PASSENGER",
                "status": "ACTIVE",
                "is_verified": True,
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }


class UpdateUserRequest(BaseModel):
    """Request schema for updating user profile."""

    full_name: Optional[str] = Field(None, min_length=1, max_length=255, description="Full name")
    email: Optional[EmailStr] = Field(None, description="Email address")
    avatar_url: Optional[str] = Field(None, description="Avatar URL")

    class Config:
        """Pydantic config."""

        json_schema_extra = {
            "example": {
                "full_name": "Jane Doe",
                "email": "jane@example.com",
                "avatar_url": "https://example.com/avatar.jpg",
            }
        }
