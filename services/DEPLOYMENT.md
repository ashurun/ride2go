# Deployment Guide - Ride2Go Backend Services

## Deployment Checklist

### Pre-deployment

- [ ] All tests passing locally
- [ ] Code review completed
- [ ] Security scan completed
- [ ] Environment variables configured
- [ ] Database backups created
- [ ] Rollback plan documented

### Security Checklist

- [ ] Change all default passwords
- [ ] Update SECRET_KEY (min 32 characters)
- [ ] Set DEBUG=false
- [ ] Configure HTTPS certificates
- [ ] Configure firewall rules
- [ ] Set up rate limiting
- [ ] Enable CORS for production domains only
- [ ] Configure secure Redis (password, TLS)
- [ ] Set up secrets management

## Production Configuration

### Environment Variables

#### Auth Service `.env`

```env
# Production Settings
APP_NAME=Ride2Go Auth Service
DEBUG=false
ENVIRONMENT=production
LOG_LEVEL=INFO

# Database (Use RDS or managed service)
DATABASE_URL=postgresql+asyncpg://user:password@prod-db.example.com:5432/ride2go_auth
DB_POOL_SIZE=30
DB_MAX_OVERFLOW=20
DB_POOL_RECYCLE=3600

# Redis (Use ElastiCache or similar)
REDIS_URL=redis://:password@prod-redis.example.com:6379/0

# JWT Configuration
SECRET_KEY=your-super-secret-key-min-32-chars-change-this
JWT_ALGORITHM=RS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7

# OTP Configuration
OTP_EXPIRE_MINUTES=5
OTP_LENGTH=6

# SMS Configuration (Use production SMS provider)
SMS_API_KEY=prod-sms-api-key
SMS_API_URL=https://api.sms-provider.com
SMS_FROM=Ride2Go

# Email Configuration
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@ride2go.com
SMTP_PASSWORD=app-password
SMTP_FROM_EMAIL=noreply@ride2go.com

# CORS (Set to actual domains)
CORS_ORIGINS=["https://ride2go.com", "https://app.ride2go.com"]
```

#### Ride Service `.env`

```env
# Production Settings
APP_NAME=Ride2Go Ride Service
DEBUG=false
ENVIRONMENT=production
LOG_LEVEL=INFO

# Database
DATABASE_URL=postgresql+asyncpg://user:password@prod-db.example.com:5432/ride2go_ride
DB_POOL_SIZE=30
DB_MAX_OVERFLOW=20
DB_POOL_RECYCLE=3600

# Redis
REDIS_URL=redis://:password@prod-redis.example.com:6379/0

# Kafka
KAFKA_BOOTSTRAP_SERVERS=kafka-1:9092,kafka-2:9092,kafka-3:9092

# Auth Service
AUTH_SERVICE_URL=http://auth-service:8000

# Matching Configuration
MAX_DISTANCE_KM=5.0
MAX_MATCHING_TIME_SECONDS=30

# Pricing (Production rates)
BASE_FARE_MINI=2.0
BASE_FARE_SEDAN=2.5
BASE_FARE_SUV=3.0
BASE_FARE_PREMIUM=4.0

# CORS
CORS_ORIGINS=["https://ride2go.com", "https://app.ride2go.com"]
```

## Docker Deployment

### Build Images

```bash
# Build auth service
docker build -t ride2go/auth:v1.0.0 auth/

# Build ride service
docker build -t ride2go/ride:v1.0.0 ride/

# Push to registry
docker push ride2go/auth:v1.0.0
docker push ride2go/ride:v1.0.0
```

### Docker Swarm

```yaml
version: '3.9'

services:
  auth-service:
    image: ride2go/auth:v1.0.0
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
    environment:
      DATABASE_URL: postgresql+asyncpg://user:password@postgres:5432/ride2go_auth
      REDIS_URL: redis://:password@redis:6379/0
    ports:
      - "8001:8000"
    networks:
      - ride2go-net

  ride-service:
    image: ride2go/ride:v1.0.0
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
    environment:
      DATABASE_URL: postgresql+asyncpg://user:password@postgres:5432/ride2go_ride
      REDIS_URL: redis://:password@redis:6379/0
      KAFKA_BOOTSTRAP_SERVERS: kafka:9092
    ports:
      - "8002:8000"
    networks:
      - ride2go-net

networks:
  ride2go-net:
    driver: overlay
```

## Kubernetes Deployment

### Create Namespaces

```bash
kubectl create namespace ride2go
kubectl create namespace ride2go-data
```

### Create Secrets

```bash
kubectl create secret generic db-credentials \
  --from-literal=username=postgres \
  --from-literal=password=secure-password \
  -n ride2go

kubectl create secret generic app-secrets \
  --from-literal=secret-key=your-min-32-char-secret \
  --from-literal=sms-api-key=your-sms-key \
  -n ride2go
```

### Create ConfigMaps

```bash
kubectl create configmap app-config \
  --from-literal=environment=production \
  --from-literal=log-level=INFO \
  -n ride2go
```

### Auth Service Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
  namespace: ride2go
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      containers:
      - name: auth-service
        image: ride2go/auth:v1.0.0
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
        - name: SECRET_KEY
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: secret-key
        resources:
          requests:
            memory: "256Mi"
            cpu: "500m"
          limits:
            memory: "512Mi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 10
          periodSeconds: 30
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 10

---
apiVersion: v1
kind: Service
metadata:
  name: auth-service
  namespace: ride2go
spec:
  selector:
    app: auth-service
  ports:
  - protocol: TCP
    port: 8000
    targetPort: 8000
  type: LoadBalancer
```

### Ride Service Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ride-service
  namespace: ride2go
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ride-service
  template:
    metadata:
      labels:
        app: ride-service
    spec:
      containers:
      - name: ride-service
        image: ride2go/ride:v1.0.0
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
        - name: KAFKA_BOOTSTRAP_SERVERS
          valueFrom:
            configMapKeyRef:
              name: app-config
              key: kafka-servers
        resources:
          requests:
            memory: "256Mi"
            cpu: "500m"
          limits:
            memory: "512Mi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 10
          periodSeconds: 30
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 10

---
apiVersion: v1
kind: Service
metadata:
  name: ride-service
  namespace: ride2go
spec:
  selector:
    app: ride-service
  ports:
  - protocol: TCP
    port: 8000
    targetPort: 8000
  type: LoadBalancer
```

### Deploy to Kubernetes

```bash
# Create namespace and secrets
kubectl apply -f namespace.yaml
kubectl apply -f secrets.yaml

# Deploy services
kubectl apply -f auth-deployment.yaml
kubectl apply -f ride-deployment.yaml

# Check status
kubectl get deployments -n ride2go
kubectl get pods -n ride2go
kubectl get svc -n ride2go

# View logs
kubectl logs -n ride2go -l app=auth-service --tail=100
kubectl logs -n ride2go -l app=ride-service --tail=100

# Scale services
kubectl scale deployment auth-service --replicas=5 -n ride2go
```

## Database Migrations

### Create Migration

```bash
cd auth
alembic revision --autogenerate -m "Add new column"
```

### Apply Migrations

```bash
# Development
poetry run alembic upgrade head

# Production (with safety)
alembic upgrade head --sql > migration.sql
# Review SQL, then apply:
alembic upgrade head
```

### Rollback

```bash
# Rollback one version
alembic downgrade -1

# Rollback to specific version
alembic downgrade <revision>
```

## Monitoring & Logging

### Application Logs

Configure centralized logging:

```python
# In main.py
import logging.config

logging_config = {
    "version": 1,
    "handlers": {
        "default": {
            "class": "logging.StreamHandler",
        },
        "file": {
            "class": "logging.handlers.RotatingFileHandler",
            "filename": "/var/log/ride2go/app.log",
            "maxBytes": 10485760,  # 10MB
            "backupCount": 10,
        },
    },
}
logging.config.dictConfig(logging_config)
```

### Health Check

```bash
# Check service health
curl https://api.ride2go.com/health

# Health check in monitoring
- Every 30 seconds
- Timeout: 10 seconds
- Retries: 3
```

### Metrics Collection

```bash
# Prometheus metrics endpoint
curl https://api.ride2go.com/metrics

# Grafana dashboards
- Request latency
- Error rates
- Database connections
- Cache hit rate
```

## Backup & Recovery

### Database Backup

```bash
# Daily backup
pg_dump -h prod-db.example.com -U postgres ride2go_auth | gzip > backup-auth-$(date +%Y%m%d).sql.gz

# Automated via cron
0 2 * * * pg_dump -h prod-db.example.com -U postgres ride2go_auth | gzip > /backups/auth-$(date +\%Y\%m\%d).sql.gz
```

### Redis Backup

```bash
# Redis backup
redis-cli -h prod-redis.example.com BGSAVE

# Copy dump.rdb regularly
*/6 * * * * aws s3 cp /var/lib/redis/dump.rdb s3://backups/redis-dump.rdb
```

### Recovery Procedure

```bash
# Database recovery
gunzip < backup-auth-20240101.sql.gz | psql -h recovery-db.example.com -U postgres

# Redis recovery
redis-cli -h recovery-redis.example.com SHUTDOWN
cp dump.rdb /var/lib/redis/
redis-server /etc/redis/redis.conf
redis-cli BGREWRITEAOF
```

## Rollout & Rollback

### Blue-Green Deployment

```bash
# Blue (current production)
docker service create --name ride2go-blue ...

# Green (new version)
docker service create --name ride2go-green ...

# Test green
curl http://ride2go-green/health

# Switch traffic
docker service update --update-order stop-first ride2go-blue

# Monitor
docker service logs ride2go-green

# If issues, rollback
docker service update --image ride2go/auth:v1.0.0 ride2go-blue
```

### Canary Deployment

```bash
# Route 5% traffic to new version
kubectl set image deployment/auth-service \
  auth-service=ride2go/auth:v1.1.0 \
  --record -n ride2go

# Monitor metrics
kubectl logs -n ride2go -l app=auth-service

# Increase traffic gradually
kubectl patch deployment auth-service -n ride2go \
  --type='json' -p='[{"op": "replace", "path": "/spec/replicas", "value":5}]'
```

## Post-deployment Verification

### Checklist

```bash
# Health checks
curl https://api.ride2go.com/health
curl https://api.ride2go.com/rides/health

# Database connectivity
psql -h prod-db.example.com -U postgres -c "SELECT 1;"

# Redis connectivity
redis-cli -h prod-redis.example.com PING

# API functionality
curl -X POST https://api.ride2go.com/auth/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "+1234567890"}'

# Check logs for errors
kubectl logs -n ride2go -l app=auth-service --since=5m | grep ERROR

# Monitor metrics
# Check Grafana dashboards for anomalies
```

## Performance Tuning

### Database Optimization

```sql
-- Analyze tables
ANALYZE users;
ANALYZE rides;

-- Vacuum
VACUUM ANALYZE users;
VACUUM ANALYZE rides;

-- Check slow queries
SELECT * FROM pg_stat_statements
ORDER BY total_time DESC
LIMIT 10;
```

### Connection Pool Optimization

```python
# In settings
DB_POOL_SIZE = 30  # Increase for high load
DB_MAX_OVERFLOW = 20
```

### Caching Strategy

```python
# Increase Redis memory if needed
# Implement cache warming for hot data
# Set up cache invalidation strategy
```

## Incident Response

### Service Down

```bash
# Check status
kubectl get pods -n ride2go

# Check logs
kubectl logs -n ride2go -l app=auth-service --tail=100

# Restart pod
kubectl delete pod -n ride2go <pod-name>

# Check health
curl https://api.ride2go.com/health
```

### High Latency

```bash
# Check database
SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 5;

# Check cache
redis-cli INFO stats

# Check resource usage
kubectl top nodes
kubectl top pods -n ride2go

# Scale up if needed
kubectl scale deployment auth-service --replicas=5 -n ride2go
```

### Database Issues

```bash
# Check connections
SELECT datname, usename, count(*) FROM pg_stat_activity GROUP BY datname, usename;

# Kill idle connections
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle';

# Run maintenance
VACUUM ANALYZE;
REINDEX DATABASE ride2go_auth;
```

## Disaster Recovery

### Recovery Time Objective (RTO): 1 hour
### Recovery Point Objective (RPO): 1 hour

Steps:
1. Restore from latest backup
2. Apply transaction logs
3. Restore Redis from dump
4. Restart services
5. Verify data integrity
6. Restore traffic

---

For questions or issues, contact DevOps team or check logs.
