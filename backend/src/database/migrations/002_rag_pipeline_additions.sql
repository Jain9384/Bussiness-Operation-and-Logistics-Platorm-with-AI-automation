-- =====================================================
-- RAG Pipeline Database Additions
-- =====================================================
-- Additional tables and triggers for RAG pipeline functionality

-- Create AI Operation Logs Table
CREATE TABLE IF NOT EXISTS ai_operation_logs (
    id SERIAL PRIMARY KEY,
    correlation_id VARCHAR(100) UNIQUE NOT NULL,
    operation_type VARCHAR(50),
    query TEXT,
    retrieval_method VARCHAR(50),
    sql_query TEXT,
    embedding_query TEXT,
    results_count INTEGER,
    llm_prompt TEXT,
    llm_response TEXT,
    tokens_used INTEGER,
    latency_ms INTEGER,
    error_message TEXT,
    user_id INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_operation_logs_correlation_id ON ai_operation_logs(correlation_id);
CREATE INDEX IF NOT EXISTS idx_operation_logs_created_at ON ai_operation_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_operation_logs_user_id ON ai_operation_logs(user_id);

-- Create Embedding Sync Queue Table
CREATE TABLE IF NOT EXISTS embedding_sync_queue (
    id SERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id INTEGER NOT NULL,
    operation VARCHAR(20) NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'processing', 'processed', 'failed'
    retry_count INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    processed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON embedding_sync_queue(status);
CREATE INDEX IF NOT EXISTS idx_sync_queue_created_at ON embedding_sync_queue(created_at);
CREATE INDEX IF NOT EXISTS idx_sync_queue_table_record ON embedding_sync_queue(table_name, record_id);

-- Create Data Access Logs Table (for auditing)
CREATE TABLE IF NOT EXISTS data_access_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    table_name VARCHAR(100),
    operation VARCHAR(20), -- 'SELECT', 'INSERT', 'UPDATE', 'DELETE'
    record_ids INTEGER[],
    query_text TEXT,
    accessed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_access_logs_user_id ON data_access_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_access_logs_accessed_at ON data_access_logs(accessed_at);
CREATE INDEX IF NOT EXISTS idx_access_logs_table_name ON data_access_logs(table_name);

-- Create Knowledge Base Table
CREATE TABLE IF NOT EXISTS knowledge_base (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'general',
    tags TEXT[],
    metadata JSONB DEFAULT '{}',
    embedding JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_knowledge_base_category ON knowledge_base(category);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_title ON knowledge_base(title);

-- =====================================================
-- Database Triggers for Embedding Synchronization
-- =====================================================

-- Drop existing trigger function if exists
DROP FUNCTION IF EXISTS queue_embedding_sync() CASCADE;

-- Create trigger function for embedding sync
CREATE OR REPLACE FUNCTION queue_embedding_sync()
RETURNS TRIGGER AS $$
BEGIN
    -- Only queue if the record actually changed
    IF (TG_OP = 'UPDATE' AND OLD IS NOT DISTINCT FROM NEW) THEN
        RETURN NEW;
    END IF;

    -- Insert into sync queue
    INSERT INTO embedding_sync_queue (table_name, record_id, operation)
    VALUES (
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        TG_OP
    )
    ON CONFLICT DO NOTHING; -- Avoid duplicates

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to relevant tables

-- Orders table
DROP TRIGGER IF EXISTS order_embedding_sync_trigger ON orders;
CREATE TRIGGER order_embedding_sync_trigger
AFTER INSERT OR UPDATE OR DELETE ON orders
FOR EACH ROW EXECUTE FUNCTION queue_embedding_sync();

-- Inventory table
DROP TRIGGER IF EXISTS inventory_embedding_sync_trigger ON inventory;
CREATE TRIGGER inventory_embedding_sync_trigger
AFTER INSERT OR UPDATE OR DELETE ON inventory
FOR EACH ROW EXECUTE FUNCTION queue_embedding_sync();

-- Shipments table
DROP TRIGGER IF EXISTS shipment_embedding_sync_trigger ON shipments;
CREATE TRIGGER shipment_embedding_sync_trigger
AFTER INSERT OR UPDATE OR DELETE ON shipments
FOR EACH ROW EXECUTE FUNCTION queue_embedding_sync();

-- Audit logs table
DROP TRIGGER IF EXISTS audit_log_embedding_sync_trigger ON audit_logs;
CREATE TRIGGER audit_log_embedding_sync_trigger
AFTER INSERT ON audit_logs
FOR EACH ROW EXECUTE FUNCTION queue_embedding_sync();

-- Product risk assessments table
DROP TRIGGER IF EXISTS risk_embedding_sync_trigger ON product_risk_assessments;
CREATE TRIGGER risk_embedding_sync_trigger
AFTER INSERT OR UPDATE ON product_risk_assessments
FOR EACH ROW EXECUTE FUNCTION queue_embedding_sync();

-- =====================================================
-- Add Embedding Columns to Tables (if not exist)
-- =====================================================

-- Add embedding column to orders table
DO $$ 
DECLARE
    column_type text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        column_type := 'vector(1536)';
    ELSE
        column_type := 'jsonb'; -- Fallback to JSONB if pgvector is missing
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE orders ADD COLUMN embedding ' || column_type;
    END IF;
END $$;

-- Add embedding column to inventory table
DO $$ 
DECLARE
    column_type text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        column_type := 'vector(1536)';
    ELSE
        column_type := 'jsonb'; -- Fallback to JSONB
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='inventory' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE inventory ADD COLUMN embedding ' || column_type;
    END IF;
END $$;

-- Add embedding column to shipments table
DO $$ 
DECLARE
    column_type text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        column_type := 'vector(1536)';
    ELSE
        column_type := 'jsonb'; -- Fallback to JSONB
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='shipments') AND 
       NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='shipments' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE shipments ADD COLUMN embedding ' || column_type;
    END IF;
END $$;

-- Add embedding column to audit_logs table
DO $$ 
DECLARE
    column_type text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        column_type := 'vector(1536)';
    ELSE
        column_type := 'jsonb'; -- Fallback to JSONB
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='audit_logs' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE audit_logs ADD COLUMN embedding ' || column_type;
    END IF;
END $$;

-- Add embedding column to product_risk_assessments table
DO $$ 
DECLARE
    column_type text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        column_type := 'vector(1536)';
    ELSE
        column_type := 'jsonb'; -- Fallback to JSONB
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='product_risk_assessments' AND column_name='embedding') THEN
        EXECUTE 'ALTER TABLE product_risk_assessments ADD COLUMN embedding ' || column_type;
    END IF;
END $$;

-- =====================================================
-- Create Indexes for Performance
-- =====================================================

-- Vector similarity search indexes (Only if extension exists)
DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        CREATE INDEX IF NOT EXISTS idx_orders_embedding ON orders USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
        CREATE INDEX IF NOT EXISTS idx_inventory_embedding ON inventory USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
    END IF;
END $$;

-- Table-specific indexes for common queries
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(order_date DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_product_name ON inventory(product_name);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory(category);
CREATE INDEX IF NOT EXISTS idx_inventory_low_stock ON inventory(current_stock) WHERE current_stock < reorder_threshold;

-- Full-text search indexes
CREATE INDEX IF NOT EXISTS idx_orders_fts ON orders USING GIN (to_tsvector('english', 
    COALESCE(order_number, '') || ' ' || 
    COALESCE(status, '') || ' ' || 
    COALESCE(shipping_address::text, '')
));

CREATE INDEX IF NOT EXISTS idx_inventory_fts ON inventory USING GIN (to_tsvector('english',
    COALESCE(product_name, '') || ' ' || 
    COALESCE(category, '')
));

-- =====================================================
-- Utility Functions
-- =====================================================

-- Function to get pending sync count
CREATE OR REPLACE FUNCTION get_pending_sync_count()
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM embedding_sync_queue WHERE status = 'pending');
END;
$$ LANGUAGE plpgsql;

-- Function to clean up old processed sync records
CREATE OR REPLACE FUNCTION cleanup_old_sync_records(days_old INTEGER DEFAULT 30)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM embedding_sync_queue
    WHERE status = 'processed'
      AND processed_at < NOW() - (days_old || ' days')::INTERVAL;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- Verify Installation
-- =====================================================

-- Check if pgvector extension is installed
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        RAISE NOTICE 'WARNING: pgvector extension not installed. Using JSONB fallback.';
    ELSE
        RAISE NOTICE 'pgvector extension is installed ✓';
    END IF;
END $$;
