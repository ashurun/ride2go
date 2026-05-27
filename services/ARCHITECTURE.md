# Ride2Go Backend Architecture

## System Overview

Ride2Go is a modern, microservices-based ride-sharing platform built with FastAPI, PostgreSQL, and async Python.

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Applications                       │
│                  (Web, Mobile, Admin Dashboard)                  │
└─────────────────────┬──────────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
    ┌────────┐   ┌────────┐   ┌────────┐
    │  Auth  │   │  Ride  │   │ Other  │
    │Service │   │Service │   │Services│
    └────────┘   └────────┘   └────────┘
        │             │             │
        └─────────────┼─────────────┘
                      │
        ┌─────────────┼──────────────┬──────────┐
        │             │              │          │
        ▼             ▼              ▼          ▼
    ┌─────────┐  ┌────────┐   ┌────────┐  ┌──────┐
    │PostgreSQL  │  │Redis  │   │Kafka  │  │MinIO │
    │(w/PostGIS) │  │Cache  │   │Events │  │Store │
    └─────────┘  └────────┘   └────────┘  └──────┘
```

## Microservices Architecture

### Auth Service (`services/auth/`)

**Purpose:** Handle user authentication and authorization

**Responsibilities:**
- OTP generation and verification
- User registration and profile management
- JWT token generation and validation
- Role-based access control
- Session management

**Key Components:**

1. **Security Module** (`core/security.py`)
   - JWT token creation with RS256 algorithm
   - Password hashing with bcrypt
   - OTP generation and validation
   - Token decoding and role extraction

2. **Authentication Service** (`services/auth_service.py`)
   - Send OTP via SMS
   - Verify OTP and create user
   - Refresh tokens
   - Get current user information
   - Logout and session invalidation

3. **Database Models** (`models/user.py`)
   - User entity with roles and status
   - Indexed on phone, email, role, status
   - Supports 2FA and profile information

4. **API Routes** (`api/routes.py`)
   - POST `/auth/otp/send` - Send OTP
   - POST `/auth/otp/verify` - Verify and get tokens
   - POST `/auth/token/refresh` - Refresh access token
   - GET `/auth/me` - Current user info
   - PUT `/auth/me` - Update profile
   - POST `/auth/logout` - Logout

**Dependencies:**
- FastAPI for HTTP framework
- SQLAlchemy for ORM
- Redis for OTP caching
- PostgreSQL for data storage
- JWT (python-jose) for token management

### Ride Service (`services/ride/`)

**Purpose:** Manage ride requests, matching, and tracking

**Responsibilities:**
- Ride request creation
- Driver-passenger matching
- Fare estimation and calculation
- Ride status lifecycle management
- Ride cancellation handling

**Key Components:**

1. **Ride Model** (`models/ride.py`)
   - Ride entity with status and location
   - Support for multiple vehicle types
   - Pricing information tracking
   - Indexed on passenger_id, driver_id, status

2. **Ride Service** (`services/ride_service.py`)
   - Create new rides
   - Find matching drivers (geo-based)
   - Update ride status with state machine
   - Cancel rides with reasons
   - List user rides with pagination

3. **Pricing Service** (`services/pricing_service.py`)
   - Calculate fares based on:
     - Distance (Haversine formula)
     - Duration
     - Vehicle type
     - Surge multiplier
   - Provide fare breakdown
   - Support dynamic pricing

4. **Ride State Machine**
   ```
   REQUESTED → MATCHING → ASSIGNED → DRIVER_ARRIVED
      → OTP_VERIFIED → IN_PROGRESS → COMPLETED

   Any state → CANCELLED (with proper validation)
   ```

5. **API Routes** (`api/routes.py`)
   - POST `/rides` - Create ride
   - GET `/rides/{id}` - Get ride details
   - PATCH `/rides/{id}/status` - Update status
   - POST `/rides/{id}/cancel` - Cancel ride
   - POST `/rides/estimate` - Estimate fare
   - GET `/rides` - List rides (paginated)

**Dependencies:**
- FastAPI for HTTP framework
- SQLAlchemy for ORM
- Geopy for distance calculations
- PostgreSQL with PostGIS for spatial queries
- Redis for caching
- Kafka for event streaming (future)

## Core Infrastructure

### Database Layer

**PostgreSQL 16 with PostGIS**

Databases:
- `ride2go_auth` - User authentication data
- `ride2go_ride` - Ride and matching data

Key Tables:
1. `users` (Auth Service)
   - Columns: id, phone, email, full_name, avatar_url, role, status
   - Indexes: phone, email, role, status, created_at

2. `rides` (Ride Service)
   - Columns: id, passenger_id, driver_id, status, locations, pricing
   - Indexes: passenger_id, driver_id, status, created_at
   - Composite indexes for common queries

Connection Pooling:
- Pool size: 20 connections
- Max overflow: 10 additional connections
- Pool recycling: 3600 seconds

### Caching Layer

**Redis 7**

Usage:
1. OTP Storage
   - Key: `otp:{phone}`
   - TTL: 5 minutes (configurable)
   - Value: 6-digit OTP code

2. Session Invalidation
   - Key: `logout:{user_id}`
   - TTL: 15 minutes
   - Value: "1"

3. Ride Cache (future)
   - Recent rides
   - Driver availability
   - Hot data

### Message Queue

**Kafka (Optional, architecture-ready)**

Topics:
- `ride-events` - Ride lifecycle events
- `user-events` - User activities
- `driver-events` - Driver activities

Uses:
- Async notifications
- Analytics events
- Service-to-service communication

### Object Storage

**MinIO (S3-compatible)**

Uses:
- User avatars
- Document storage
- Ride receipts
- Trip reports

## API Design

### Request/Response Pattern

All endpoints follow RESTful principles:

```
Request:
POST /api/endpoint
Content-Type: application/json
Authorization: Bearer <token>
{
  "field": "value"
}

Response:
200 OK
Content-Type: application/json
{
  "id": "uuid",
  "status": "SUCCESS",
  "data": { ... }
}
```

### Error Handling

Standard error responses:

```json
{
  "detail": "Error message"
}
```

HTTP Status Codes:
- 200: Success
- 201: Created
- 400: Bad request
- 401: Unauthorized
- 403: Forbidden
- 404: Not found
- 422: Validation error
- 500: Server error

### Authentication

JWT Token Flow:
1. User sends phone in OTP request
2. Service sends 6-digit OTP via SMS
3. User verifies OTP
4. Service returns:
   - `access_token` (expires in 15 minutes)
   - `refresh_token` (expires in 7 days)
   - User information

Token Structure:
- Algorithm: RS256 (RSA signatures)
- Claims: sub (user_id), role, exp, iat, type

## Data Flow

### Ride Creation Flow

```
1. User sends ride request
   ↓
2. Service validates location data
   ↓
3. Service estimates distance and duration
   ↓
4. Pricing service calculates fare
   ↓
5. Create ride in database
   ↓
6. Start matching process (async)
   ↓
7. Return ride confirmation
```

### Driver Matching Flow

```
1. New ride created
   ↓
2. Query available drivers nearby (max 5km)
   ↓
3. Filter by vehicle type match
   ↓
4. Filter by acceptance rate
   ↓
5. Send offer to driver
   ↓
6. Wait for driver acceptance (30s timeout)
   ↓
7. Update ride status to ASSIGNED
   ↓
8. Notify passenger
```

## Security Considerations

### Authentication & Authorization

1. **JWT Tokens**
   - RS256 algorithm for security
   - Short-lived access tokens (15 min)
   - Long-lived refresh tokens (7 days)
   - Token invalidation on logout

2. **Password Security**
   - Bcrypt hashing with salt
   - 10+ rounds of hashing
   - No plaintext passwords stored

3. **OTP Security**
   - 6-digit random codes
   - 5-minute expiration
   - Single-use validation
   - Rate limiting (future)

### API Security

1. **CORS**
   - Whitelist allowed origins
   - Credentials only from trusted sources

2. **Rate Limiting**
   - OTP sending: 1 request per minute per phone
   - Login attempts: 5 per 15 minutes per phone

3. **Input Validation**
   - Pydantic schemas for all inputs
   - Type checking
   - Length limits on strings

### Data Security

1. **Transport**
   - HTTPS in production
   - Secure Redis connections

2. **Storage**
   - Hashed passwords
   - Encrypted sensitive fields
   - Audit logs for sensitive operations

## Performance Optimization

### Database Optimization

1. **Indexing Strategy**
   - Single column indexes on frequently queried fields
   - Composite indexes for common WHERE clauses
   - Proper index maintenance

2. **Query Optimization**
   - Connection pooling (20 connections)
   - Query result caching
   - Efficient pagination

3. **PostGIS Optimization**
   - Spatial indexes for location queries
   - Proper geometry data types

### Application Optimization

1. **Async/Await**
   - All I/O operations are non-blocking
   - Efficient resource utilization
   - Better throughput

2. **Caching**
   - OTP caching in Redis
   - Session data caching
   - Ride history caching (future)

3. **Lazy Loading**
   - Load related objects only when needed
   - Reduce memory footprint

## Scalability Architecture

### Horizontal Scaling

1. **Stateless Services**
   - No session state in service memory
   - All state in database/cache
   - Easy to add/remove instances

2. **Load Balancing**
   - Distribute across multiple service instances
   - Health checks for automatic failover
   - Round-robin or least connections

3. **Database Scaling**
   - Read replicas for queries
   - Write through primary
   - Vertical scaling for storage

### Vertical Scaling

1. **Connection Pooling**
   - Reuse database connections
   - Reduce connection overhead

2. **Cache Optimization**
   - More Redis memory
   - Better hit rates

3. **Service Resources**
   - More CPU for computation
   - More memory for operations

## Monitoring & Observability

### Health Checks

Each service provides:
- `GET /health` - Service health status
- `GET /` - Service information

### Logging

1. **Application Logs**
   - Structured logging (JSON format)
   - Log levels: INFO, WARNING, ERROR
   - Request/response logging

2. **Audit Logs**
   - Authentication events
   - Sensitive operations
   - Admin actions

### Metrics (Future)

1. **Application Metrics**
   - Request count/latency
   - Error rates
   - Queue depths

2. **Business Metrics**
   - Rides completed
   - Driver acceptance rate
   - Fare trends

## Deployment Strategy

### Container Deployment

1. **Docker Images**
   - Multi-stage builds for smaller images
   - Python 3.12 slim base
   - Non-root user execution

2. **Docker Compose**
   - Local development setup
   - All infrastructure in one command
   - Easy cleanup

3. **Kubernetes (Future)**
   - Stateless service deployment
   - Auto-scaling capabilities
   - Rolling updates

### Database Migrations

Using Alembic for schema management:

```bash
# Create migration
alembic revision --autogenerate -m "Add new column"

# Apply migrations
alembic upgrade head
```

## Development Workflow

### Code Organization

```
service/
├── app/
│   ├── api/
│   │   ├── deps.py          # Dependency injection
│   │   └── routes.py        # API endpoints
│   ├── core/
│   │   ├── config.py        # Settings
│   │   ├── database.py      # DB setup
│   │   └── security.py      # Auth/crypto
│   ├── models/
│   │   └── *.py             # SQLAlchemy models
│   ├── schemas/
│   │   └── *.py             # Pydantic schemas
│   ├── services/
│   │   └── *.py             # Business logic
│   └── main.py              # FastAPI app
├── tests/
│   └── test_*.py            # Unit/integration tests
├── pyproject.toml           # Dependencies
└── Dockerfile               # Container image
```

### Testing Strategy

1. **Unit Tests**
   - Service layer logic
   - Security functions
   - Utility functions

2. **Integration Tests**
   - API endpoints
   - Database operations
   - External service calls

3. **E2E Tests**
   - Full user workflows
   - Happy paths
   - Error scenarios

## Future Enhancements

1. **Real-time Features**
   - WebSocket for live tracking
   - Real-time notifications
   - Push notifications

2. **Advanced Matching**
   - Machine learning for matching
   - Multi-criteria optimization
   - Demand prediction

3. **Payments**
   - Integration with payment gateways
   - Digital wallet support
   - Expense tracking

4. **Analytics**
   - Trip analytics
   - Driver performance metrics
   - Revenue insights

5. **Admin Dashboard**
   - Real-time monitoring
   - Manual interventions
   - Reporting and analytics

## Technology Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Runtime | Python | 3.12+ |
| Framework | FastAPI | 0.109+ |
| Server | Uvicorn | 0.27+ |
| ORM | SQLAlchemy | 2.0+ |
| Database | PostgreSQL | 16 |
| Spatial | PostGIS | 3.4 |
| Cache | Redis | 7 |
| Message Queue | Kafka | 7.5 |
| Storage | MinIO | Latest |
| Testing | Pytest | 7.4+ |
| Code Quality | Black, Ruff | Latest |
| Containerization | Docker | Latest |
| Orchestration | Docker Compose | 3.9+ |

---

For more information, see:
- [README.md](./README.md) - Overview and quick start
- [GETTING_STARTED.md](./GETTING_STARTED.md) - Detailed setup guide
- Individual service READMEs in auth/ and ride/ directories
