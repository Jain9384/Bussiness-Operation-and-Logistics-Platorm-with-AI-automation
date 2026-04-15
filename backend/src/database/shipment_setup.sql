-- Logistics Delay Analytics Dashboard Setup Script

DROP TABLE IF EXISTS shipments CASCADE;

-- 1. Create shipments table with correct columns
CREATE TABLE shipments (
    shipment_id SERIAL PRIMARY KEY,
    order_id VARCHAR(255),
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    delay_minutes INT DEFAULT 0,
    risk_level VARCHAR(20) DEFAULT 'LOW',
    status VARCHAR(50) DEFAULT 'In Transit',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create or Update pg_notify trigger for real-time dashboard
CREATE OR REPLACE FUNCTION notify_shipment_update()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM pg_notify('shipment_update', json_build_object(
        'shipment_id', NEW.shipment_id,
        'order_id', NEW.order_id,
        'delay_minutes', NEW.delay_minutes,
        'status', NEW.status
    )::text);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS shipment_update_trigger ON shipments;
CREATE TRIGGER shipment_update_trigger
AFTER INSERT OR UPDATE ON shipments
FOR EACH ROW EXECUTE FUNCTION notify_shipment_update();
