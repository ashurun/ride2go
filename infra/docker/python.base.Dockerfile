##############################################################################
# Ride2Go — Python Service Base Dockerfile
# Multi-stage build: development (hot-reload) + production (optimized)
##############################################################################

# ── Base ──────────────────────────────────────────────────────────────────────
FROM python:3.12-slim AS base

# Security: non-root user
RUN groupadd -r ride2go && useradd -r -g ride2go ride2go

# System dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Poetry
ENV POETRY_VERSION=1.8.2 \
    POETRY_HOME=/opt/poetry \
    POETRY_VENV=/opt/poetry-venv \
    POETRY_CACHE_DIR=/opt/.cache \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN python3 -m venv $POETRY_VENV \
    && $POETRY_VENV/bin/pip install -U pip setuptools \
    && $POETRY_VENV/bin/pip install poetry==${POETRY_VERSION}

ENV PATH="${POETRY_VENV}/bin:${PATH}"

WORKDIR /app

# ── Dependencies ──────────────────────────────────────────────────────────────
FROM base AS deps

COPY pyproject.toml poetry.lock* ./

RUN poetry config virtualenvs.in-project true \
    && poetry install --no-root --no-interaction

# ── Development (hot reload via watchfiles) ───────────────────────────────────
FROM deps AS development

ENV ENVIRONMENT=development \
    DEBUG=true

COPY . .

RUN poetry install --no-interaction

# Health check uses curl
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

USER ride2go
EXPOSE 8000

CMD ["poetry", "run", "uvicorn", "app.main:app", \
     "--host", "0.0.0.0", "--port", "8000", \
     "--reload", "--reload-dir", "app", \
     "--log-level", "debug"]

# ── Production ────────────────────────────────────────────────────────────────
FROM base AS production

ENV ENVIRONMENT=production \
    DEBUG=false \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Copy only venv from deps stage (no poetry)
COPY --from=deps /app/.venv /app/.venv
ENV PATH="/app/.venv/bin:$PATH"

COPY . .

# Remove dev files
RUN find . -type d -name __pycache__ -exec rm -rf {} + \
    && find . -name "*.pyc" -delete \
    && find . -name "*.pyo" -delete

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

USER ride2go
EXPOSE 8000

CMD ["/app/.venv/bin/uvicorn", "app.main:app", \
     "--host", "0.0.0.0", "--port", "8000", \
     "--workers", "4", \
     "--loop", "uvloop", \
     "--log-level", "info"]
