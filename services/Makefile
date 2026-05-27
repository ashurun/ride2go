.PHONY: help build up down logs restart clean test lint format

help:
	@echo "Ride2Go Services - Make Commands"
	@echo "=================================="
	@echo "make build              - Build Docker images"
	@echo "make up                 - Start all services"
	@echo "make down               - Stop all services"
	@echo "make logs               - View service logs"
	@echo "make restart            - Restart services"
	@echo "make clean              - Clean up containers and volumes"
	@echo "make test-auth          - Run auth service tests"
	@echo "make test-ride          - Run ride service tests"
	@echo "make test               - Run all tests"
	@echo "make lint-auth          - Lint auth service"
	@echo "make lint-ride          - Lint ride service"
	@echo "make lint               - Lint all services"
	@echo "make format-auth        - Format auth service code"
	@echo "make format-ride        - Format ride service code"
	@echo "make format             - Format all code"
	@echo "make dev-auth           - Run auth service in dev mode"
	@echo "make dev-ride           - Run ride service in dev mode"

build:
	docker-compose build

up:
	docker-compose up -d
	@echo "Services started!"
	@echo "Auth Service:  http://localhost:8001"
	@echo "Ride Service:  http://localhost:8002"
	@echo "MinIO Console: http://localhost:9001"

down:
	docker-compose down

logs:
	docker-compose logs -f

logs-auth:
	docker-compose logs -f auth-service

logs-ride:
	docker-compose logs -f ride-service

restart:
	docker-compose restart

clean:
	docker-compose down -v
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .pytest_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name .mypy_cache -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	@echo "Cleanup complete!"

test-auth:
	cd auth && poetry run pytest -v

test-ride:
	cd ride && poetry run pytest -v

test:
	@echo "Testing Auth Service..."
	cd auth && poetry run pytest -v
	@echo "\nTesting Ride Service..."
	cd ride && poetry run pytest -v

test-cov:
	cd auth && poetry run pytest --cov=app --cov-report=html
	cd ride && poetry run pytest --cov=app --cov-report=html
	@echo "Coverage reports generated in htmlcov/"

lint-auth:
	cd auth && poetry run ruff check app tests
	cd auth && poetry run mypy app

lint-ride:
	cd ride && poetry run ruff check app tests
	cd ride && poetry run mypy app

lint:
	@echo "Linting Auth Service..."
	$(MAKE) lint-auth
	@echo "\nLinting Ride Service..."
	$(MAKE) lint-ride

format-auth:
	cd auth && poetry run black app tests
	cd auth && poetry run ruff check app tests --fix
	cd auth && poetry run isort app tests

format-ride:
	cd ride && poetry run black app tests
	cd ride && poetry run ruff check app tests --fix
	cd ride && poetry run isort app tests

format:
	@echo "Formatting Auth Service..."
	$(MAKE) format-auth
	@echo "\nFormatting Ride Service..."
	$(MAKE) format-ride
	@echo "Code formatted!"

dev-auth:
	cd auth && poetry run uvicorn app.main:app --reload --port 8001 --host 0.0.0.0

dev-ride:
	cd ride && poetry run uvicorn app.main:app --reload --port 8002 --host 0.0.0.0

db-init:
	docker-compose exec postgres psql -U postgres -f /docker-entrypoint-initdb.d/init.sql

db-shell:
	docker-compose exec postgres psql -U postgres

redis-cli:
	docker-compose exec redis redis-cli -a password

health:
	@echo "Auth Service:"
	@curl -s http://localhost:8001/health | jq . || echo "Not available"
	@echo "\nRide Service:"
	@curl -s http://localhost:8002/health | jq . || echo "Not available"

version:
	@echo "Auth Service version:"
	@curl -s http://localhost:8001/ | jq .version || echo "Not available"
	@echo "\nRide Service version:"
	@curl -s http://localhost:8002/ | jq .version || echo "Not available"

docs:
	@echo "Auth Service Docs:  http://localhost:8001/docs"
	@echo "Ride Service Docs:  http://localhost:8002/docs"

docker-clean:
	docker system prune -f
	docker volume prune -f

.DEFAULT_GOAL := help
