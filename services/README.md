# Ride2Go Backend Services

Production-ready FastAPI microservices for a ride-sharing platform.

## Architecture

### Services

1. **Auth Service** (`/auth`) - Authentication and authorization
   - OTP-based authentication
   - JWT token management
   - User profile management
   - Role-based access control

2. **Ride Service** (`/ride`) - Ride management
   - Ride request creation
   - Driver matching
   - Fare estimation and calculation
   - Ride status tracking
   - Cancellation handling

### Infrastructure

- **PostgreSQL 16** with PostGIS for geospatial queries
- **Redis 7** for caching and OTP storage
- **Kafka** for event streaming
- **MinIO** for S3-compatible object storage

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Python 3.12+
- Poetry (for local development)

### Using Docker Compose

```bash
cd /sessions/happy-pensive-wright/mnt/ride2go/services

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f auth-service
docker-compose logs -f ride-service

# Stop services
docker-compose down
```

### Service Endpoints

- Auth Service: http://localhost:8001
- Ride Service: http://localhost:8002
- PostgreSQL: localhost:5432
- Redis: localhost:6379
- Kafka: localhost:9092
- MinIO: http://localhost:9000

### API Documentation

- Auth Service Docs: http://localhost:8001/docs
- Ride Service Docs: http://localhost:8002/docs

## Local Development

### Auth Service

```bash
cd auth

# Install dependencies
poetry install

# Create .env file
cp .env.example .env

# Run server
poetry run uvicorn app.main:app --reload --port 8001

# Run tests
poetry run pytest

# Lint
poetry run black app tests
poetry run ruff check app tests --fix
```

### Ride Service

```bash
cd ride

# Install dependencies
poetry install

# Create .env file
cp .env.example .env

# Run server
poetry run uvicorn app.main:app --reload --port 8002

# Run tests
poetry run pytest

# Lint
poetry run black app tests
poetry run ruff check app tests --fix
```

## Project Structure

```
services/
├── auth/
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py          # Dependencies (auth, db)
│   │   │   └── routes.py        # API endpoints
│   │   ├── core/
│   │   │   ├── config.py        # Settings
│   │   │   ├── database.py      # DB session
│   │   │   └── security.py      # JWT, password hashing
│   │   ├── models/
│   │   │   └── user.py          # User model
│   │   ├── schemas/
│   │   │   └── auth.py          # Pydantic schemas
│   │   ├── services/
│   │   │   └── auth_service.py  # Auth logic
│   │   └── main.py              # FastAPI app
│   ├── tests/
│   │   └── test_auth.py         # Auth tests
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── .env.example
│
├── ride/
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py          # Dependencies
│   │   │   └── routes.py        # API endpoints
│   │   ├── core/
│   │   │   ├── config.py        # Settings
│   │   │   └── database.py      # DB session
│   │   ├── models/
│   │   │   └── ride.py          # Ride model
│   │   ├── schemas/
│   │   │   └── ride.py          # Pydantic schemas
│   │   ├── services/
│   │   │   ├── ride_service.py  # Ride logic
│   │   │   └── pricing_service.py # Pricing
│   │   └── main.py              # FastAPI app
│   ├── tests/
│   │   └── test_ride.py         # Ride tests
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── .env.example
│
├── docker-compose.yml
├── init-db.sql
└── README.md
```

## API Endpoints

### Auth Service

```
POST   /auth/otp/send              - Send OTP to phone
POST   /auth/otp/verify            - Verify OTP and get tokens
POST   /auth/token/refresh         - Refresh access token
GET    /auth/me                    - Get current user
PUT    /auth/me                    - Update user profile
POST   /auth/logout                - Logout user
GET    /health                     - Health check
```

### Ride Service

```
POST   /rides                      - Create new ride
GET    /rides/{id}                 - Get ride details
PATCH  /rides/{id}/status          - Update ride status
POST   /rides/{id}/cancel          - Cancel ride
POST   /rides/estimate             - Estimate fare
GET    /rides                      - List user rides
GET    /health                     - Health check
```

## Configuration

### Environment Variables

See `.env.example` in each service directory.

### Database

Databases are automatically created by `init-db.sql`:
- `ride2go_auth` - Auth service database
- `ride2go_ride` - Ride service database

### Redis

- Default: `redis://localhost:6379/0`
- Password: `password`

## Authentication

The platform uses JWT tokens with RS256 algorithm.

### Token Flow

1. User sends OTP request with phone number
2. Service sends OTP via SMS
3. User verifies OTP
4. Service returns access + refresh tokens
5. User includes token in Authorization header: `Bearer <token>`
6. Refresh token can be used to get new access token

## Ride Status Flow

```
REQUESTED → MATCHING → ASSIGNED → DRIVER_ARRIVED → OTP_VERIFIED → IN_PROGRESS → COMPLETED
   ↓          ↓          ↓            ↓                 ↓              ↓
   └─────────────────────────────────────────────────────────────── CANCELLED
```

## Pricing Model

Base fare varies by vehicle type (MINI, SEDAN, SUV, PREMIUM):
- Base fare (fixed starting price)
- Distance charge (per km)
- Time charge (per minute)
- Platform fee (10% of subtotal)
- Surge multiplier (during peak hours)

## Testing

```bash
# Run all tests
poetry run pytest

# Run with coverage
poetry run pytest --cov=app

# Run specific test
poetry run pytest tests/test_auth.py::test_health_check -v
```

## Deployment

### Docker Build

```bash
# Build auth service
docker build -t ride2go-auth:1.0.0 auth/

# Build ride service
docker build -t ride2go-ride:1.0.0 ride/

# Push to registry
docker push ride2go-auth:1.0.0
docker push ride2go-ride:1.0.0
```

### Kubernetes

Configuration files for Kubernetes deployment are in `/infra`.

## Monitoring

Services expose health check and metrics endpoints:
- Health: `GET /health`
- Metrics: `GET /metrics` (via FastAPI)

## Error Handling

All endpoints return standard error responses:

```json
{
  "detail": "Error message"
}
```

Common HTTP status codes:
- 200: Success
- 400: Bad request
- 401: Unauthorized
- 403: Forbidden
- 404: Not found
- 422: Validation error
- 500: Server error

## Security

- JWT tokens with RS256 algorithm
- Bcrypt password hashing
- CORS middleware
- HTTPS in production
- Rate limiting (to be implemented)
- Request validation via Pydantic

## Performance Considerations

- Async/await throughout
- Connection pooling for database
- Redis caching for OTP
- Proper indexing on database tables
- Efficient distance calculations

## Contributing

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and run tests
3. Format code: `poetry run black app tests`
4. Lint: `poetry run ruff check app tests --fix`
5. Commit and push
6. Create pull request

## License

Proprietary - Ride2Go
