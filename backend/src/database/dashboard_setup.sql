-- ---------------------------------------------------------
-- DASHBOARD SETUP: Tables, Triggers, and Notifications
-- ---------------------------------------------------------

-- 1. Create Tables if they don't exist
CREATE TABLE IF NOT EXISTS geo_risks (
    id SERIAL PRIMARY KEY,
    region VARCHAR(100),
    lat FLOAT,
    lng FLOAT,
    risk_score INT,
    risk_type VARCHAR(100),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS login_events (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100),
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(50),
    device VARCHAR(100),
    success BOOLEAN,
    session_duration INT
);

CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    amount DECIMAL(10, 2),
    product_category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS module_events (
    id SERIAL PRIMARY KEY,
    module_id VARCHAR(100),
    module_name VARCHAR(100),
    user_id VARCHAR(100),
    action VARCHAR(100),
    duration_ms INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS logistics_delays (
    id SERIAL PRIMARY KEY,
    route_id VARCHAR(100),
    origin VARCHAR(100),
    destination VARCHAR(100),
    lat FLOAT,
    lng FLOAT,
    intensity INT DEFAULT 0,
    delay_minutes INT,
    delay_reason TEXT,
    shipment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activity_log (
    id SERIAL PRIMARY KEY,
    event_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    event_type VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS bottlenecks (
    id SERIAL PRIMARY KEY,
    process_id VARCHAR(100),
    process_name VARCHAR(100),
    queue_depth INT,
    avg_wait_ms INT,
    severity VARCHAR(50),
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory (
    id SERIAL PRIMARY KEY,
    product_id VARCHAR(100),
    product_name VARCHAR(100),
    stock_level INT,
    reorder_point INT,
    warehouse_id VARCHAR(100),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS risk_alerts (
    id SERIAL PRIMARY KEY,
    alert_id VARCHAR(100),
    alert_type VARCHAR(100),
    severity VARCHAR(50),
    entity_id VARCHAR(100),
    entity_type VARCHAR(100),
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    acknowledged BOOLEAN DEFAULT FALSE
);

-- 2. Create pg_notify Function
CREATE OR REPLACE FUNCTION notify_dashboard_change()
RETURNS trigger AS $$
BEGIN
  PERFORM pg_notify('dashboard_update', json_build_object(
    'table', TG_TABLE_NAME,
    'action', TG_OP
  )::text);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Apply Triggers to all tables
DROP TRIGGER IF EXISTS trg_notify_sales ON sales;
CREATE TRIGGER trg_notify_sales AFTER INSERT OR UPDATE OR DELETE ON sales FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_login_events ON login_events;
CREATE TRIGGER trg_notify_login_events AFTER INSERT OR UPDATE OR DELETE ON login_events FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_geo_risks ON geo_risks;
CREATE TRIGGER trg_notify_geo_risks AFTER INSERT OR UPDATE OR DELETE ON geo_risks FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_logistics_delays ON logistics_delays;
CREATE TRIGGER trg_notify_logistics_delays AFTER INSERT OR UPDATE OR DELETE ON logistics_delays FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_bottlenecks ON bottlenecks;
CREATE TRIGGER trg_notify_bottlenecks AFTER INSERT OR UPDATE OR DELETE ON bottlenecks FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_inventory ON inventory;
CREATE TRIGGER trg_notify_inventory AFTER INSERT OR UPDATE OR DELETE ON inventory FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_risk_alerts ON risk_alerts;
CREATE TRIGGER trg_notify_risk_alerts AFTER INSERT OR UPDATE OR DELETE ON risk_alerts FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_activity_log ON activity_log;
CREATE TRIGGER trg_notify_activity_log AFTER INSERT OR UPDATE OR DELETE ON activity_log FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();

DROP TRIGGER IF EXISTS trg_notify_module_events ON module_events;
CREATE TRIGGER trg_notify_module_events AFTER INSERT OR UPDATE OR DELETE ON module_events FOR EACH ROW EXECUTE FUNCTION notify_dashboard_change();
