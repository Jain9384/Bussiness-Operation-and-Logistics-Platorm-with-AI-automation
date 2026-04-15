-- Real-time Dashboard Trigger System
-- This script sets up the mandatory tables and triggers for the real-time pipeline.

-- 1. Create the shared notify function
CREATE OR REPLACE FUNCTION notify_dashboard_change()
RETURNS trigger AS $$
BEGIN
  PERFORM pg_notify('dashboard_update', json_build_object(
    'table', TG_TABLE_NAME,
    'action', TG_OP,
    'id', CASE WHEN TG_OP = 'DELETE' THEN OLD.id ELSE NEW.id END
  )::text);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Ensure tables exist (creating lightweight versions for dashboard if missing)
-- These are aligned with the user's requested SQL queries.

CREATE TABLE IF NOT EXISTS geo_risks (
    id SERIAL PRIMARY KEY,
    region VARCHAR(100),
    lat DECIMAL(10, 8),
    lng DECIMAL(11, 8),
    risk_score INTEGER,
    risk_type VARCHAR(50),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS login_events (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    device VARCHAR(100),
    success BOOLEAN,
    session_duration INTEGER
);

CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    amount DECIMAL(15, 2),
    product_category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS module_events (
    id SERIAL PRIMARY KEY,
    module_id VARCHAR(50),
    module_name VARCHAR(100),
    user_id INTEGER,
    action VARCHAR(100),
    duration_ms INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS logistics_delays (
    id SERIAL PRIMARY KEY,
    route_id INTEGER,
    origin VARCHAR(100),
    destination VARCHAR(100),
    delay_minutes INTEGER,
    delay_reason TEXT,
    shipment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activity_log (
    id SERIAL PRIMARY KEY,
    event_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    event_type VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS bottlenecks (
    id SERIAL PRIMARY KEY,
    process_id VARCHAR(50),
    process_name VARCHAR(100),
    queue_depth INTEGER,
    avg_wait_ms INTEGER,
    severity VARCHAR(20),
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

-- Note: inventory and risk_alerts might already exist, we'll just ensure they have the right columns
CREATE TABLE IF NOT EXISTS inventory (
    id SERIAL PRIMARY KEY,
    product_id INTEGER,
    product_name VARCHAR(100),
    stock_level INTEGER,
    reorder_point INTEGER,
    warehouse_id INTEGER,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS risk_alerts (
    id SERIAL PRIMARY KEY,
    alert_id VARCHAR(50),
    alert_type VARCHAR(50),
    severity VARCHAR(20),
    entity_id INTEGER,
    entity_type VARCHAR(50),
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    acknowledged BOOLEAN DEFAULT FALSE
);

-- 3. Apply triggers to ALL tables
DO $$
DECLARE
    t text;
    tables text[] := ARRAY['sales', 'login_events', 'geo_risks', 'logistics_delays', 'bottlenecks', 'inventory', 'risk_alerts', 'activity_log', 'module_events'];
BEGIN
    FOREACH t IN ARRAY tables LOOP
        -- Drop if exists to avoid errors on multiple runs
        EXECUTE format('DROP TRIGGER IF EXISTS trg_notify_%I ON %I', t, t);
        EXECUTE format('CREATE TRIGGER trg_notify_%I AFTER INSERT OR UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change()', t, t);
    END LOOP;
END $$;
