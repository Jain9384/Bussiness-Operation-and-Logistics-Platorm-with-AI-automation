-- =====================================================
-- LOGISTICS DATA TABLES - DATABASE SCHEMA
-- Tables: tracking, shipments, orders_data
-- =====================================================

-- =====================================================
-- 1. TRACKING TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS tracking (
    tracking_id VARCHAR(50) PRIMARY KEY,
    origin_country VARCHAR(100) NOT NULL,
    destination_country VARCHAR(100) NOT NULL,
    shipping_method VARCHAR(50) NOT NULL CHECK (shipping_method IN ('Air', 'Sea', 'Road')),
    package_weight DECIMAL(10, 2),
    customs_value DECIMAL(12, 2),
    delivery_status VARCHAR(50) NOT NULL CHECK (delivery_status IN ('Delivered', 'In Transit', 'Held in Customs')),
    transit_time_days INTEGER,
    carbon_footprint DECIMAL(10, 2),
    anomaly_flag BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. SHIPMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS shipments (
    shipment_id VARCHAR(50) PRIMARY KEY,
    origin_region VARCHAR(100) NOT NULL,
    destination_region VARCHAR(100) NOT NULL,
    vessel_class VARCHAR(100),
    transit_distance_nm INTEGER,
    weather_score DECIMAL(5, 2),
    port_congestion DECIMAL(5, 2),
    carrier_reliability DECIMAL(5, 2),
    is_delayed VARCHAR(10) CHECK (is_delayed IN ('Yes', 'No')),
    delay_reason VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. ORDERS_DATA TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS orders_data (
    order_data_id SERIAL PRIMARY KEY,
    price DECIMAL(10, 2),
    available_qty INTEGER,
    revenue DECIMAL(12, 2),
    customer_type VARCHAR(50),
    stock_level INTEGER,
    lead_time_days INTEGER,
    circle_time_days INTEGER,
    shipping_carrier VARCHAR(100),
    shipping_cost DECIMAL(10, 4),
    supplier_location VARCHAR(100),
    route VARCHAR(50),
    lead_time_product INTEGER,
    manufacture_lead_time INTEGER,
    inspection_status VARCHAR(50) CHECK (inspection_status IN ('Pending', 'Fail', 'Pass')),
    defect_rate DECIMAL(5, 2),
    transport_mode VARCHAR(50) CHECK (transport_mode IN ('Air', 'Road', 'Sea')),
    costs DECIMAL(12, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- CREATE INDEXES FOR PERFORMANCE
-- =====================================================

-- Tracking table indexes
CREATE INDEX IF NOT EXISTS idx_tracking_origin ON tracking(origin_country);
CREATE INDEX IF NOT EXISTS idx_tracking_destination ON tracking(destination_country);
CREATE INDEX IF NOT EXISTS idx_tracking_status ON tracking(delivery_status);
CREATE INDEX IF NOT EXISTS idx_tracking_method ON tracking(shipping_method);
CREATE INDEX IF NOT EXISTS idx_tracking_anomaly ON tracking(anomaly_flag);

-- Shipments table indexes
CREATE INDEX IF NOT EXISTS idx_shipments_origin ON shipments(origin_region);
CREATE INDEX IF NOT EXISTS idx_shipments_destination ON shipments(destination_region);
CREATE INDEX IF NOT EXISTS idx_shipments_delayed ON shipments(is_delayed);
CREATE INDEX IF NOT EXISTS idx_shipments_vessel ON shipments(vessel_class);

-- Orders_data table indexes
CREATE INDEX IF NOT EXISTS idx_orders_data_customer_type ON orders_data(customer_type);
CREATE INDEX IF NOT EXISTS idx_orders_data_carrier ON orders_data(shipping_carrier);
CREATE INDEX IF NOT EXISTS idx_orders_data_supplier ON orders_data(supplier_location);
CREATE INDEX IF NOT EXISTS idx_orders_data_route ON orders_data(route);
CREATE INDEX IF NOT EXISTS idx_orders_data_inspection ON orders_data(inspection_status);
CREATE INDEX IF NOT EXISTS idx_orders_data_transport ON orders_data(transport_mode);

-- =====================================================
-- CREATE UPDATE TIMESTAMP TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_logistics_data_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for each table
CREATE TRIGGER update_tracking_timestamp 
    BEFORE UPDATE ON tracking
    FOR EACH ROW 
    EXECUTE FUNCTION update_logistics_data_timestamp();

CREATE TRIGGER update_shipments_timestamp 
    BEFORE UPDATE ON shipments
    FOR EACH ROW 
    EXECUTE FUNCTION update_logistics_data_timestamp();

CREATE TRIGGER update_orders_data_timestamp 
    BEFORE UPDATE ON orders_data
    FOR EACH ROW 
    EXECUTE FUNCTION update_logistics_data_timestamp();

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================
-- Run these to verify tables were created correctly:

-- SELECT COUNT(*) as tracking_count FROM tracking;
-- SELECT COUNT(*) as shipments_count FROM shipments;
-- SELECT COUNT(*) as orders_data_count FROM orders_data;
