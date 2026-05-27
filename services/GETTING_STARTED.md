# Getting Started - Ride2Go Backend Services

## Overview

This guide will help you get the Ride2Go backend services running locally for development.

## Prerequisites

- Docker Desktop (latest version)
- Docker Compose
- Git
- Python 3.12+ (for local development without Docker)
- Poetry (for local development)

## Quick Start with Docker

### 1. Clone and Navigate

```bash
cd /sessions/happy-pensive-wright/mnt/ride2go/services
```

### 2. Start Services

```bash
docker-compose up -d
```

This will start:
- PostgreSQL (port 5432)
- Redis (port 6379)
- Zookeeper (port 2181)
- Kafka (port 9092)
- MinIO (ports 9000, 9001)
- Auth Service (port 8001)
- Ride Service (port 8002)

### 3. Verify Services

Check service health:
```bash
curl http://localhost:8001/health
curl http://localhost:8002/health
```

Access API Documentation:
- Auth Service: http://localhost:8001/docs
- Ride Service: http://localhost:8002/docs

### 4. Make First API Call

#### Send OTP

```bash
curl -X POST http://localhost:8001/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "+1234567890"}'
```

#### Create a Ride (requires mock token)

```bash
curl -X POST http://localhost:8002/rides \
  -H "Authorization: Bearer mock-token" \
  -H "Content-Type: application/json" \
  -d '{
    "pickup_lat": 40.7128,
    "pickup_lng": -74.0060,
    "pickup_address": "123 Main St, New York, NY",
    "dropoff_lat": 40.7580,
    "dropoff_lng": -73.9855,
    "dropoff_address": "Times Square, New York, NY",
    "vehicle_type": "SEDAN"
  }'
```

#### Estimate Fare

```bash
curl -X POST http://localhost:8002/rides/estimate \
  -H "Authorization: Bearer mock-token" \
  -H "Content-Type: application/json" \
  -d '{
    "pickup_lat": 40.7128,
    "pickup_lng": -74.0060,
    "dropoff_lat": 40.7580,
    "dropoff_lng": -73.9855,
    "vehicle_type": "SEDAN"
  }'
```

## Local Development Setup

### Auth Service

```bash
cd auth

# Create virtual environment and install dependencies
poetry install

# Create .env file from example
cp .env.example .env

# Run development server (requires PostgreSQL and Redis running)
poetry run uvicorn app.main:app --reload --port 8001

# Run tests
poetry run pytest -v

# Format code
poetry run black app tests
poetry run isort app tests

# Lint
poetry run ruff check app tests --fix
```

### Ride Service

```bash
cd ride

# Create virtual environment and install dependencies
poetry install

# Create .env file from example
cp .env.example .env

# Run development server (requires PostgreSQL and Redis running)
poetry run uvicorn app.main:app --reload --port 8002

# Run tests
poetry run pytest -v

# Format code
poetry run black app tests
poetry run isort app tests

# Lint
poetry run ruff check app tests --fix
```

## Common Commands

### Using Make

```bash
make help              # Show all available commands
make up               # Start all services
make down             # Stop all services
make logs             # View all logs
make logs-auth        # View auth service logs
make test             # Run all tests
make lint             # Lint all services
make format           # Format all code
make clean            # Clean up everything
make health           # Check service health
```

### Docker Commands

```bash
# View logs
docker-compose logs -f auth-service
docker-compose logs -f ride-service

# Restart services
docker-compose restart

# Stop services
docker-compose down

# Remove volumes (clean slate)
docker-compose down -v

# Rebuild images
docker-compose build
```

### Database

Access PostgreSQL:
```bash
docker-compose exec postgres psql -U postgres
```

List databases:
```sql
\l
```

Connect to auth database:
```sql
\c ride2go_auth
```

View tables:
```sql
\dt
```

Access Redis:
```bash
docker-compose exec redis redis-cli -a password
```

### Kafka

List topics:
```bash
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092
```

Create topic:
```bash
docker-compose exec kafka kafka-topics --create \
  --bootstrap-server localhost:9092 \
  --topic ride-events \
  --partitions 1 \
  --replication-factor 1
```

## Testing

### Run All Tests

```bash
make test
```

### Run Specific Service Tests

```bash
make test-auth
make test-ride
```

### Run with Coverage

```bash
make test-cov
```

## Code Quality

### Format Code

```bash
make format
```

### Lint Code

```bash
make lint
```

### Type Checking

```bash
cd auth && poetry run mypy app
cd ride && poetry run mypy app
```

## Troubleshooting

### Services Won't Start

1. Check Docker is running:
   ```bash
   docker ps
   ```

2. Check logs:
   ```bash
   docker-compose logs
   ```

3. Rebuild images:
   ```bash
   docker-compose down -v
   docker-compose up -d --build
   ```

### Database Connection Issues

1. Verify PostgreSQL is running:
   ```bash
   docker-compose exec postgres pg_isready
   ```

2. Check connection string in .env files

3. Reset database:
   ```bash
   docker-compose down -v
   docker-compose up -d postgres
   ```

### Redis Connection Issues

1. Verify Redis is running:
   ```bash
   docker-compose exec redis redis-cli ping
   ```

2. Check Redis URL in .env files

3. Clear Redis cache:
   ```bash
   docker-compose exec redis redis-cli -a password FLUSHALL
   ```

### Port Conflicts

If ports are already in use, modify docker-compose.yml:

```yaml
auth-service:
  ports:
    - "8001:8000"  # Change to "8011:8000" for example
```

### Import Errors

Clear Python cache:
```bash
find . -type d -name __pycache__ -exec rm -rf {} +
find . -type d -name .pytest_cache -exec rm -rf {} +
```

## Development Workflow

### 1. Create Feature Branch

```bash
git checkout -b feature/my-feature
```

### 2. Make Changes

Edit code in your service directory.

### 3. Test Changes

```bash
make test-auth  # or test-ride
```

### 4. Format and Lint

```bash
make format-auth  # or format-ride
make lint-auth    # or lint-ride
```

### 5. Commit Changes

```bash
git add .
git commit -m "feat: Add my feature"
```

### 6. Push and Create PR

```bash
git push origin feature/my-feature
```

## API Examples

### Create User via OTP

1. Send OTP:
```bash
curl -X POST http://localhost:8001/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "+1234567890"}'
```

2. Verify OTP (default OTP in mock is: check Redis):
```bash
docker-compose exec redis redis-cli -a password get "otp:+1234567890"
```

3. Use the OTP to verify:
```bash
curl -X POST http://localhost:8001/auth/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"phone": "+1234567890", "otp": "123456"}'
```

### Ride Lifecycle

1. Create ride:
```bash
RIDE_ID=$(curl -s -X POST http://localhost:8002/rides \
  -H "Authorization: Bearer mock-token" \
  -H "Content-Type: application/json" \
  -d '{
    "pickup_lat": 40.7128,
    "pickup_lng": -74.0060,
    "pickup_address": "123 Main St",
    "dropoff_lat": 40.7580,
    "dropoff_lng": -73.9855,
    "dropoff_address": "Times Square",
    "vehicle_type": "SEDAN"
  }' | jq -r '.id')
echo "Created ride: $RIDE_ID"
```

2. Get ride:
```bash
curl -X GET http://localhost:8002/rides/$RIDE_ID \
  -H "Authorization: Bearer mock-token"
```

3. Update status:
```bash
curl -X PATCH http://localhost:8002/rides/$RIDE_ID/status \
  -H "Authorization: Bearer mock-token" \
  -H "Content-Type: application/json" \
  -d '{"status": "MATCHING"}'
```

4. Cancel ride:
```bash
curl -X POST http://localhost:8002/rides/$RIDE_ID/cancel \
  -H "Authorization: Bearer mock-token" \
  -H "Content-Type: application/json" \
  -d '{"reason": "User requested cancellation"}'
```

## Performance Monitoring

### Check Service Status

```bash
make health
```

### View Logs with Filtering

```bash
docker-compose logs --follow --timestamps auth-service | grep ERROR
docker-compose logs --follow --timestamps ride-service | grep ERROR
```

### Database Connections

```bash
docker-compose exec postgres psql -U postgres -c \
  "SELECT datname, usename, count(*) FROM pg_stat_activity GROUP BY datname, usename;"
```

## Production Deployment Notes

1. Change SECRET_KEY in .env files
2. Set DEBUG=false
3. Use strong database passwords
4. Configure proper logging
5. Set up HTTPS with reverse proxy
6. Configure proper CORS origins
7. Use environment-specific settings
8. Set up monitoring and alerting
9. Configure backup strategy for databases
10. Use managed services (RDS, ElastiCache) in production

## Next Steps

1. Read the [README.md](./README.md) for architecture details
2. Check individual service READMEs for more info
3. Review API documentation at http://localhost:8001/docs and http://localhost:8002/docs
4. Explore the codebase structure
5. Set up your IDE with Python type checking
6. Configure git hooks for automated testing

## Support

For issues or questions:
1. Check logs: `docker-compose logs`
2. Review troubleshooting section above
3. Check service health endpoints
4. Review code comments and docstrings
5. Check test files for usage examples

Happy coding!
