-- ─────────────────────────────────────────────────────────────────────────────
-- Ride2Go Database Initialization
-- Creates schemas and extensions for each microservice
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Extensions ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- UUID generation
CREATE EXTENSION IF NOT EXISTS "postgis";        -- Geospatial queries
CREATE EXTENSION IF NOT EXISTS "postgis_topology";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- Fuzzy text search
CREATE EXTENSION IF NOT EXISTS "unaccent";       -- Text normalization
CREATE EXTENSION IF NOT EXISTS "btree_gist";     -- GiST indexes for ranges

-- ── Schemas (one per microservice = true isolation) ──────────────────────────
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS user_profile;
CREATE SCHEMA IF NOT EXISTS ride;
CREATE SCHEMA IF NOT EXISTS pricing;
CREATE SCHEMA IF NOT EXISTS payment;
CREATE SCHEMA IF NOT EXISTS rating;
CREATE SCHEMA IF NOT EXISTS support;
CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS admin;

-- ── Shared enums ─────────────────────────────────────────────────────────────
DO $$ BEGIN
  -- User roles
  CREATE TYPE public.user_role AS ENUM ('passenger', 'driver', 'admin', 'super_admin');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  -- Account status
  CREATE TYPE public.account_status AS ENUM (
    'pending_verification', 'active', 'suspended', 'banned', 'deactivated'
  );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  -- Ride status (state machine)
  CREATE TYPE public.ride_status AS ENUM (
    'requested',        -- Passenger submitted request
    'searching',        -- Matching algorithm running
    'driver_assigned',  -- Driver accepted
    'driver_en_route',  -- Driver heading to pickup
    'driver_arrived',   -- Driver at pickup location
    'otp_verified',     -- Passenger verified OTP
    'in_progress',      -- Ride underway
    'completed',        -- Ride finished
    'cancelled_passenger', -- Cancelled by passenger
    'cancelled_driver',    -- Cancelled by driver
    'cancelled_system'     -- Cancelled by system (timeout, etc.)
  );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  -- Vehicle type
  CREATE TYPE public.vehicle_type AS ENUM ('mini', 'sedan', 'suv', 'luxury', 'bike');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  -- Payment method
  CREATE TYPE public.payment_method AS ENUM ('cash', 'upi', 'card', 'wallet', 'corporate');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  -- Payment status
  CREATE TYPE public.payment_status AS ENUM (
    'pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded'
  );
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ── Grant schema access to service user ──────────────────────────────────────
GRANT ALL PRIVILEGES ON DATABASE ride2go TO ride2go;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA auth TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA user_profile TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA ride TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA pricing TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA payment TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA rating TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA support TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA analytics TO ride2go;
GRANT ALL PRIVILEGES ON SCHEMA admin TO ride2go;

-- ── Seed config data ──────────────────────────────────────────────────────────
-- Pricing config (pricing schema populated by pricing service via Alembic)
-- City: Mumbai (default seeded for dev)

SELECT 'Database initialization complete' as status;
