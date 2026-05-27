"""FastAPI application factory."""

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import router as ride_router
from app.core.config import get_settings
from app.core.database import DatabaseManager
from app.services.ride_service import RideServiceException

logger = logging.getLogger(__name__)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator:
    """
    FastAPI lifespan context manager for startup and shutdown events.

    Args:
        app: FastAPI application instance.

    Yields:
        None.
    """
    # Startup
    logger.info("Starting up ride service")
    DatabaseManager.initialize()

    yield

    # Shutdown
    logger.info("Shutting down ride service")
    await DatabaseManager.close()


def create_app() -> FastAPI:
    """
    Create and configure FastAPI application.

    Returns:
        Configured FastAPI instance.
    """
    settings = get_settings()

    app = FastAPI(
        title=settings.APP_NAME,
        description="Ride management service for Ride2Go",
        version=settings.APP_VERSION,
        debug=settings.DEBUG,
        lifespan=lifespan,
    )

    # CORS Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
        allow_methods=settings.CORS_ALLOW_METHODS,
        allow_headers=settings.CORS_ALLOW_HEADERS,
    )

    # Include routers
    app.include_router(ride_router)

    # Health check endpoint
    @app.get(
        "/health",
        tags=["health"],
        summary="Health Check",
        description="Check if service is running",
    )
    async def health_check() -> dict[str, str]:
        """Health check endpoint."""
        return {"status": "healthy", "service": settings.APP_NAME}

    # Root endpoint
    @app.get(
        "/",
        tags=["info"],
        summary="API Info",
        description="Get API information",
    )
    async def root() -> dict[str, str]:
        """Root endpoint with API information."""
        return {
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "environment": settings.ENVIRONMENT,
        }

    # Exception handlers
    @app.exception_handler(RideServiceException)
    async def ride_service_exception_handler(request, exc: RideServiceException):
        """Handle ride service exceptions."""
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Ride service error"},
        )

    @app.exception_handler(Exception)
    async def general_exception_handler(request, exc: Exception):
        """Handle general exceptions."""
        logger.error(f"Unhandled exception: {str(exc)}")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal server error"},
        )

    logger.info(f"FastAPI app created: {settings.APP_NAME}")

    return app


# Create app instance
app = create_app()
