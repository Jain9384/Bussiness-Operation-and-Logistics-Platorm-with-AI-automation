-- =====================================================
-- Migration 003: Extend audit_logs ENUM types
-- Adds new entity_type and action values for all modules
-- =====================================================

-- Extend entity_type ENUM
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'employee';
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'alert';
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'shipment';
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'tracking';
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'session';
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'ai_query';
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'analytics';
ALTER TYPE "enum_audit_logs_entity_type" ADD VALUE IF NOT EXISTS 'event';

-- Extend action ENUM
ALTER TYPE "enum_audit_logs_action" ADD VALUE IF NOT EXISTS 'acknowledge';
ALTER TYPE "enum_audit_logs_action" ADD VALUE IF NOT EXISTS 'resolve';
ALTER TYPE "enum_audit_logs_action" ADD VALUE IF NOT EXISTS 'login_failed';
ALTER TYPE "enum_audit_logs_action" ADD VALUE IF NOT EXISTS 'register';
ALTER TYPE "enum_audit_logs_action" ADD VALUE IF NOT EXISTS 'password_reset';
ALTER TYPE "enum_audit_logs_action" ADD VALUE IF NOT EXISTS 'checkout';
ALTER TYPE "enum_audit_logs_action" ADD VALUE IF NOT EXISTS 'ai_query';

-- Add composite index for time-range queries on entity_type
CREATE INDEX IF NOT EXISTS idx_audit_entity_type_time ON audit_logs (entity_type, timestamp DESC);
-- Index for fast user activity lookups
CREATE INDEX IF NOT EXISTS idx_audit_user_id ON audit_logs (user_id, timestamp DESC);
