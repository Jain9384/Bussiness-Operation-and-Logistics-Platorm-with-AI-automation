-- AGI Logistics Platform: Core PostgreSQL Schema
-- Requires pgvector extension for LLM memory embeddings

CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
    supplier_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    reliability_score DECIMAL(5,2) DEFAULT 100.0, -- Updated by agents
    location VARCHAR(255),
    contact_email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    sku_id VARCHAR(50) PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    supplier_id UUID REFERENCES suppliers(supplier_id),
    current_stock INT DEFAULT 0,
    buffer_stock_level INT DEFAULT 100,
    warehouse_location VARCHAR(100),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Shipments (Active & Historical)
CREATE TABLE IF NOT EXISTS shipments (
    shipment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku_id VARCHAR(50) REFERENCES inventory(sku_id),
    quantity INT NOT NULL,
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    expected_delivery TIMESTAMP NOT NULL,
    actual_delivery TIMESTAMP,
    status VARCHAR(50) DEFAULT 'IN_TRANSIT', -- e.g., DELIVERED, DELAYED, HALTED
    sla_penalty_tier DECIMAL(10,2) DEFAULT 0.00,
    assigned_driver_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. AGI Decisions Audit Log (Long-Term Memory)
CREATE TABLE IF NOT EXISTS agi_decisions_audit_log (
    decision_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trigger_event TEXT NOT NULL, -- e.g., "Cyclone Warning Chennai"
    event_severity VARCHAR(20),
    decision_taken TEXT NOT NULL,
    vector_embedding vector(1536), -- OpenAI ada-002 dimensions
    simulated_cost DECIMAL(12,2),
    actual_cost DECIMAL(12,2),
    is_successful BOOLEAN,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_inventory_stock ON inventory(current_stock);
-- HNSW index for fast vector similarity search in FAISS/pgvector
CREATE INDEX idx_agi_memory_vector ON agi_decisions_audit_log USING hnsw (vector_embedding vector_l2_ops);
