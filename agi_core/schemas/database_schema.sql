-- AGI Core Extensions for Logistics Platform PostgreSQL Database

-- 1. Enable pgvector for embedding storage (Long-Term Memory)
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Long-Term Memory (Past Decisions & Scenarios)
CREATE TABLE IF NOT EXISTS agi_long_term_memory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_description TEXT NOT NULL,
    vector_embedding vector(1536), -- Assuming OpenAI ada-002 embeddings
    decision_taken JSONB NOT NULL,
    outcome_status VARCHAR(50) CHECK(outcome_status IN ('SUCCESS', 'FAILURE', 'PARTIAL')),
    financial_impact DECIMAL(12,2),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast semantic similarity search
CREATE INDEX ON agi_long_term_memory USING hnsw (vector_embedding vector_l2_ops);

-- 3. Short-Term Memory (Active Agent Negotiations)
CREATE TABLE IF NOT EXISTS agi_short_term_memory (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trigger_event TEXT NOT NULL, -- e.g., 'CHENNAI_FLOOD_ALERT'
    active_agents JSONB, -- Array of agents involved
    conversation_history JSONB, -- The actual LangChain/AutoGen chat trace
    status VARCHAR(50) DEFAULT 'IN_PROGRESS' CHECK(status IN ('IN_PROGRESS', 'RESOLVED', 'ABORTED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Supplier Intelligence (For Inventory Agent)
CREATE TABLE IF NOT EXISTS supplier_intelligence (
    supplier_id INTEGER PRIMARY KEY, -- Foreign key to your existing suppliers table if any
    reliability_score DECIMAL(5,2) DEFAULT 100.0, -- 0 to 100
    average_delay_days DECIMAL(5,2) DEFAULT 0.0,
    defect_rate_percentage DECIMAL(5,2) DEFAULT 0.0,
    last_evaluated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Digital Twin Simulation Logs
CREATE TABLE IF NOT EXISTS digital_twin_simulations (
    sim_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    base_scenario_id UUID REFERENCES agi_short_term_memory(session_id),
    variables_tested JSONB, -- e.g., {"fuel_price_increase": "20%", "route": "A"}
    predicted_cost DECIMAL(12,2),
    predicted_delay_minutes INTEGER,
    confidence_score DECIMAL(5,2),
    simulated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Model Registry (Continuous Learning Layer)
CREATE TABLE IF NOT EXISTS ai_model_registry (
    model_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_name VARCHAR(100) NOT NULL, -- e.g., 'routing_q_learning_v2'
    version VARCHAR(20) NOT NULL,
    accuracy_metric DECIMAL(5,2), -- e.g., F1-Score or RMSE
    is_active BOOLEAN DEFAULT FALSE,
    deployed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    model_artifacts_path TEXT -- S3 or local path to the .pkl / .h5 file
);
