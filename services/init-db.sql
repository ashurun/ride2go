-- Initialize databases for Ride2Go services

-- Create databases
CREATE DATABASE ride2go_auth;
CREATE DATABASE ride2go_ride;

-- Connect to auth database and create extensions
\c ride2go_auth;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Connect to ride database and create extensions
\c ride2go_ride;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE ride2go_auth TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ride2go_ride TO postgres;
