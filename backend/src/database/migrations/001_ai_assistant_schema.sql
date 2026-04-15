-- Advanced AI Assistant Database Schema
-- This migration adds tables for evaluation, monitoring, versioning, and human-in-the-loop workflows

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS age;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- AI Interactions & Evaluation
-- ============================================================

CREATE TABLE IF NOT EXISTS ai_interactions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    query TEXT NOT NULL,
    response TEXT NOT NULL,
    context_retrieved JSONB DEFAULT '[]',
    tools_used JSONB DEFAULT '[]',
    workflow_steps JSONB DEFAULT '[]',
    confidence DECIMAL(5, 4) CHECK (confidence >= 0 AND confidence <= 1),
    latency_ms INTEGER,
    model_name VARCHAR(100),
    prompt_version_id INTEGER,
    session_id VARCHAR(100),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_ai_interactions_user_id ON ai_interactions(user_id);
CREATE INDEX idx_ai_interactions_created_at ON ai_interactions(created_at DESC);
CREATE INDEX idx_ai_interactions_confidence ON ai_interactions(confidence);
CREATE INDEX idx_ai_interactions_session_id ON ai_interactions(session_id);

-- ============================================================
-- Evaluation Metrics
-- ============================================================

CREATE TABLE IF NOT EXISTS evaluation_metrics (
    id SERIAL PRIMARY KEY,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(10, 6) NOT NULL,
    metric_type VARCHAR(50), -- 'accuracy', 'latency', 'cost', 'retrieval_precision', 'retrieval_recall'
    interaction_id INTEGER REFERENCES ai_interactions(id) ON DELETE CASCADE,
    metadata JSONB DEFAULT '{}',
    measured_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_evaluation_metrics_metric_name ON evaluation_metrics(metric_name);
CREATE INDEX idx_evaluation_metrics_measured_at ON evaluation_metrics(measured_at DESC);
CREATE INDEX idx_evaluation_metrics_interaction_id ON evaluation_metrics(interaction_id);

-- ============================================================
-- User Feedback
-- ============================================================

CREATE TABLE IF NOT EXISTS ai_feedback (
    id SERIAL PRIMARY KEY,
    interaction_id INTEGER REFERENCES ai_interactions(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    feedback_type VARCHAR(50), -- 'thumbs_up', 'thumbs_down', 'detailed'
    comment TEXT,
    corrected_response TEXT,
    reviewer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_ai_feedback_interaction_id ON ai_feedback(interaction_id);
CREATE INDEX idx_ai_feedback_rating ON ai_feedback(rating);
CREATE INDEX idx_ai_feedback_created_at ON ai_feedback(created_at DESC);

-- ============================================================
-- Prompt Versioning
-- ============================================================

CREATE TABLE IF NOT EXISTS prompt_versions (
    id SERIAL PRIMARY KEY,
    prompt_name VARCHAR(200) NOT NULL,
    version INTEGER NOT NULL,
    prompt_text TEXT NOT NULL,
    system_message TEXT,
    temperature DECIMAL(3, 2) DEFAULT 0.7,
    max_tokens INTEGER DEFAULT 1000,
    model_name VARCHAR(100) DEFAULT 'gpt-4o-mini',
    is_active BOOLEAN DEFAULT FALSE,
    rollout_percentage INTEGER DEFAULT 0 CHECK (rollout_percentage >= 0 AND rollout_percentage <= 100),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    description TEXT,
    tags JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    activated_at TIMESTAMP,
    deactivated_at TIMESTAMP,
    UNIQUE(prompt_name, version)
);

CREATE INDEX idx_prompt_versions_name ON prompt_versions(prompt_name);
CREATE INDEX idx_prompt_versions_is_active ON prompt_versions(is_active);
CREATE INDEX idx_prompt_versions_created_at ON prompt_versions(created_at DESC);

-- ============================================================
-- Prompt Experiments (A/B Testing)
-- ============================================================

CREATE TABLE IF NOT EXISTS prompt_experiments (
    id SERIAL PRIMARY KEY,
    experiment_name VARCHAR(200) NOT NULL UNIQUE,
    baseline_version_id INTEGER REFERENCES prompt_versions(id),
    test_version_id INTEGER REFERENCES prompt_versions(id),
    status VARCHAR(20) DEFAULT 'running', -- 'running', 'completed', 'cancelled'
    traffic_split INTEGER DEFAULT 50 CHECK (traffic_split >= 0 AND traffic_split <= 100),
    winner_version_id INTEGER REFERENCES prompt_versions(id),
    results JSONB DEFAULT '{}',
    started_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_prompt_experiments_status ON prompt_experiments(status);
CREATE INDEX idx_prompt_experiments_started_at ON prompt_experiments(started_at DESC);

-- ============================================================
-- Token Usage & Cost Tracking
-- ============================================================

CREATE TABLE IF NOT EXISTS token_usage (
    id SERIAL PRIMARY KEY,
    interaction_id INTEGER REFERENCES ai_interactions(id) ON DELETE CASCADE,
    model VARCHAR(100) NOT NULL,
    prompt_tokens INTEGER NOT NULL,
    completion_tokens INTEGER NOT NULL,
    total_tokens INTEGER GENERATED ALWAYS AS (prompt_tokens + completion_tokens) STORED,
    estimated_cost DECIMAL(10, 6),
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_token_usage_interaction_id ON token_usage(interaction_id);
CREATE INDEX idx_token_usage_model ON token_usage(model);
CREATE INDEX idx_token_usage_created_at ON token_usage(created_at DESC);
CREATE INDEX idx_token_usage_user_id ON token_usage(user_id);

-- ============================================================
-- Budget Alerts
-- ============================================================

CREATE TABLE IF NOT EXISTS budget_alerts (
    id SERIAL PRIMARY KEY,
    threshold_type VARCHAR(20) NOT NULL, -- 'daily', 'weekly', 'monthly'
    threshold_amount DECIMAL(10, 2) NOT NULL,
    current_amount DECIMAL(10, 2) DEFAULT 0,
    percentage_used INTEGER GENERATED ALWAYS AS (
        CASE 
            WHEN threshold_amount > 0 THEN LEAST((current_amount / threshold_amount * 100)::INTEGER, 100)
            ELSE 0
        END
    ) STORED,
    alert_sent BOOLEAN DEFAULT FALSE,
    period_start TIMESTAMP NOT NULL,
    period_end TIMESTAMP NOT NULL,
    last_checked TIMESTAMP DEFAULT NOW(),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_budget_alerts_threshold_type ON budget_alerts(threshold_type);
CREATE INDEX idx_budget_alerts_period_end ON budget_alerts(period_end);
CREATE INDEX idx_budget_alerts_alert_sent ON budget_alerts(alert_sent);

-- ============================================================
-- Review Queue (Human-in-the-Loop)
-- ============================================================

CREATE TABLE IF NOT EXISTS review_queue (
    id SERIAL PRIMARY KEY,
    interaction_id INTEGER REFERENCES ai_interactions(id) ON DELETE CASCADE,
    confidence DECIMAL(5, 4),
    flagged_reason VARCHAR(200),
    priority INTEGER DEFAULT 0, -- 0 = low, 1 = medium, 2 = high, 3 = critical
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'in_review', 'approved', 'rejected', 'modified'
    reviewer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP,
    admin_feedback TEXT,
    corrected_response TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_review_queue_status ON review_queue(status);
CREATE INDEX idx_review_queue_priority ON review_queue(priority DESC);
CREATE INDEX idx_review_queue_created_at ON review_queue(created_at DESC);
CREATE INDEX idx_review_queue_reviewer_id ON review_queue(reviewer_id);

-- ============================================================
-- Vector Embeddings for Hybrid Search
-- ============================================================

-- Add embedding columns using conditional logic for pgvector
DO $$ 
DECLARE
    column_type text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        column_type := 'vector(1536)';
    ELSE
        column_type := 'jsonb'; -- Fallback to JSONB
    END IF;

    -- Orders table
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE orders ADD COLUMN embedding ' || column_type;
    END IF;

    -- Inventory table
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='inventory' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE inventory ADD COLUMN embedding ' || column_type;
    END IF;

    -- Audit logs table
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='audit_logs' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE audit_logs ADD COLUMN embedding ' || column_type;
    END IF;
END $$;

-- Create vector indexes for similarity search (Only if extension exists)
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        CREATE INDEX IF NOT EXISTS idx_orders_embedding ON orders USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
        CREATE INDEX IF NOT EXISTS idx_inventory_embedding ON inventory USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
        CREATE INDEX IF NOT EXISTS idx_audit_logs_embedding ON audit_logs USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
    END IF;
END $$;

-- ============================================================
-- Knowledge Graph Metadata
-- ============================================================

CREATE TABLE IF NOT EXISTS knowledge_graph_sync (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(100) NOT NULL, -- 'supplier', 'product', 'warehouse', 'shipment', etc.
    entity_id INTEGER NOT NULL,
    graph_node_id BIGINT, -- AGE graph node ID
    last_synced TIMESTAMP DEFAULT NOW(),
    sync_status VARCHAR(20) DEFAULT 'synced', -- 'synced', 'pending', 'failed'
    metadata JSONB DEFAULT '{}',
    UNIQUE(entity_type, entity_id)
);

CREATE INDEX idx_knowledge_graph_sync_entity ON knowledge_graph_sync(entity_type, entity_id);
CREATE INDEX idx_knowledge_graph_sync_status ON knowledge_graph_sync(sync_status);

-- ============================================================
-- Auto-Optimization Triggers
-- ============================================================

CREATE TABLE IF NOT EXISTS optimization_triggers (
    id SERIAL PRIMARY KEY,
    trigger_name VARCHAR(200) NOT NULL,
    trigger_type VARCHAR(50) NOT NULL, -- 'accuracy_drop', 'latency_increase', 'cost_spike', 'drift_detected'
    threshold_value DECIMAL(10, 4),
    current_value DECIMAL(10, 4),
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'triggered', 'resolved', 'disabled'
    action_taken VARCHAR(200),
    triggered_at TIMESTAMP,
    resolved_at TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_optimization_triggers_status ON optimization_triggers(status);
CREATE INDEX idx_optimization_triggers_type ON optimization_triggers(trigger_type);
CREATE INDEX idx_optimization_triggers_triggered_at ON optimization_triggers(triggered_at DESC);

-- ============================================================
-- Views for Analytics
-- ============================================================

-- Daily AI Performance Summary
CREATE OR REPLACE VIEW daily_ai_performance AS
SELECT 
    DATE(created_at) as date,
    COUNT(*) as total_interactions,
    AVG(confidence) as avg_confidence,
    AVG(latency_ms) as avg_latency_ms,
    COUNT(CASE WHEN confidence < 0.7 THEN 1 END) as low_confidence_count,
    COUNT(DISTINCT user_id) as unique_users
FROM ai_interactions
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- Cost Summary by Period
CREATE OR REPLACE VIEW cost_summary AS
SELECT 
    DATE(created_at) as date,
    model,
    SUM(prompt_tokens) as total_prompt_tokens,
    SUM(completion_tokens) as total_completion_tokens,
    SUM(total_tokens) as total_tokens,
    SUM(estimated_cost) as total_cost,
    COUNT(*) as request_count
FROM token_usage
GROUP BY DATE(created_at), model
ORDER BY date DESC, total_cost DESC;

-- Review Queue Summary
CREATE OR REPLACE VIEW review_queue_summary AS
SELECT 
    status,
    priority,
    COUNT(*) as count,
    AVG(EXTRACT(EPOCH FROM (reviewed_at - created_at))/3600) as avg_review_time_hours
FROM review_queue
GROUP BY status, priority
ORDER BY priority DESC, status;

COMMENT ON TABLE ai_interactions IS 'Stores every AI assistant interaction with full context and metadata';
COMMENT ON TABLE evaluation_metrics IS 'Continuous evaluation metrics for AI performance monitoring';
COMMENT ON TABLE ai_feedback IS 'User and admin feedback for AI responses';
COMMENT ON TABLE prompt_versions IS 'Version control for AI prompts with rollout management';
COMMENT ON TABLE prompt_experiments IS 'A/B testing framework for prompt optimization';
COMMENT ON TABLE token_usage IS 'Token consumption and cost tracking per interaction';
COMMENT ON TABLE budget_alerts IS 'Budget monitoring and alerting system';
COMMENT ON TABLE review_queue IS 'Human-in-the-loop review queue for flagged responses';
COMMENT ON TABLE knowledge_graph_sync IS 'Synchronization status between relational DB and knowledge graph';
COMMENT ON TABLE optimization_triggers IS 'Automated optimization triggers based on performance metrics';
