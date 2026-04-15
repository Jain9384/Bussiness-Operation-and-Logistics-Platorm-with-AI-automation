-- =====================================================
-- LOGISTICS PLATFORM - COMPLETE DATABASE SCHEMA
-- =====================================================

-- Drop existing tables if they exist (careful in production!)
DROP TABLE IF EXISTS alert_actions CASCADE;
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS daily_summaries CASCADE;
DROP TABLE IF EXISTS silent_risks CASCADE;
DROP TABLE IF EXISTS event_assignments CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS order_risk_assessments CASCADE;
DROP TABLE IF EXISTS order_status_history CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS agi_decisions CASCADE;
DROP TABLE IF EXISTS low_stock_alerts CASCADE;
DROP TABLE IF EXISTS inventory_history CASCADE;
DROP TABLE IF EXISTS supplier_performance CASCADE;
DROP TABLE IF EXISTS inventory CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS knowledge_base CASCADE;
DROP TABLE IF EXISTS ai_operation_logs CASCADE;
DROP TABLE IF EXISTS sales_predictions CASCADE;
DROP TABLE IF EXISTS escalation_tickets CASCADE;
DROP TABLE IF EXISTS suppliers CASCADE;

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'manager', 'operator', 'viewer')),
    phone VARCHAR(20),
    firebase_uid VARCHAR(255) UNIQUE,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample users
INSERT INTO users (email, password_hash, full_name, role, phone, firebase_uid, is_active) VALUES
('admin@logistics.com', '$2b$10$muipQHvV7lPmwVsueVRHUeTInp9agcqSslf7dxe9M5jOk3zAo5c0e', 'John Administrator', 'admin', '+1234567890', 'firebase_uid_001', true),
('manager@logistics.com', '$2b$10$wxyzabcdefghijklmnopqr', 'Sarah Manager', 'manager', '+1234567891', 'firebase_uid_002', true),
('operator1@logistics.com', '$2b$10$stuvwxyzabcdefghijklmn', 'Mike Operator', 'operator', '+1234567892', 'firebase_uid_003', true),
('operator2@logistics.com', '$2b$10$opqrstuvwxyzabcdefghij', 'Lisa Driver', 'operator', '+1234567893', 'firebase_uid_004', true),
('viewer@logistics.com', '$2b$10$klmnopqrstuvwxyzabcdef', 'David Viewer', 'viewer', '+1234567894', 'firebase_uid_005', true);

-- =====================================================
-- 2. EMPLOYEES TABLE
-- =====================================================
CREATE TABLE employees (
    employee_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    employee_code VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    department VARCHAR(100),
    position VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave', 'terminated')),
    hire_date DATE,
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample employees
INSERT INTO employees (user_id, employee_code, first_name, last_name, email, phone, department, position, status, hire_date, emergency_contact_name, emergency_contact_phone) VALUES
(3, 'EMP001', 'Mike', 'Operator', 'mike.operator@logistics.com', '+1234567892', 'Operations', 'Senior Driver', 'active', '2022-01-15', 'Jane Operator', '+1234567895'),
(4, 'EMP002', 'Lisa', 'Driver', 'lisa.driver@logistics.com', '+1234567893', 'Operations', 'Delivery Driver', 'active', '2022-03-20', 'Tom Driver', '+1234567896'),
(NULL, 'EMP003', 'Robert', 'Johnson', 'robert.johnson@logistics.com', '+1234567897', 'Warehouse', 'Warehouse Manager', 'active', '2021-06-10', 'Mary Johnson', '+1234567898'),
(NULL, 'EMP004', 'Emma', 'Williams', 'emma.williams@logistics.com', '+1234567899', 'Operations', 'Route Coordinator', 'active', '2022-08-05', 'Chris Williams', '+1234567800'),
(NULL, 'EMP005', 'James', 'Brown', 'james.brown@logistics.com', '+1234567801', 'Maintenance', 'Fleet Mechanic', 'on_leave', '2021-11-20', 'Susan Brown', '+1234567802');

-- =====================================================
-- 2b. CUSTOMERS TABLE
-- =====================================================
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    customer_code VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    company_name VARCHAR(255),
    billing_address JSONB NOT NULL,
    shipping_addresses JSONB DEFAULT '[]',
    default_shipping_address_id UUID,
    risk_score DECIMAL(3, 2) DEFAULT 0.0,
    risk_category VARCHAR(20) DEFAULT 'low',
    credit_limit DECIMAL(12, 2),
    payment_terms INTEGER DEFAULT 30,
    order_history_summary JSONB DEFAULT '{}',
    lifetime_value DECIMAL(12, 2) DEFAULT 0,
    total_orders INTEGER DEFAULT 0,
    avg_order_value DECIMAL(10, 2),
    last_order_date TIMESTAMP,
    status VARCHAR(20) DEFAULT 'active',
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO customers (customer_code, first_name, last_name, email, phone, company_name, billing_address) VALUES
('CUST-001', 'Alice', 'Smith', 'alice@techsol.com', '+1555001001', 'Tech Solutions Inc', '{"street": "123 Tech Park", "city": "Silicon Valley", "state": "CA"}'),
('CUST-002', 'Bob', 'Jones', 'bob@greengrocers.com','+1555001002', 'Green Grocers Ltd', '{"street": "789 Fresh Market St", "city": "Oakland", "state": "CA"}');

-- =====================================================
-- 3. ORDERS TABLE (AGI Enhanced)
-- =====================================================
CREATE TABLE orders (
    order_id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id INTEGER REFERENCES customers(customer_id),
    customer_name VARCHAR(255),
    customer_email VARCHAR(255),
    customer_phone VARCHAR(50),
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    required_date TIMESTAMP,
    shipped_date TIMESTAMP,
    delivered_date TIMESTAMP,
    subtotal DECIMAL(12, 2) DEFAULT 0,
    tax_amount DECIMAL(12, 2) DEFAULT 0,
    shipping_cost DECIMAL(10, 2) DEFAULT 0,
    discount_amount DECIMAL(12, 2) DEFAULT 0,
    total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(30) DEFAULT 'created',
    priority VARCHAR(20) DEFAULT 'normal',
    order_type VARCHAR(30) DEFAULT 'standard',
    shipping_address JSONB NOT NULL,
    shipping_method VARCHAR(50),
    tracking_number VARCHAR(100),
    carrier VARCHAR(50),
    expected_delivery TIMESTAMP,
    actual_delivery TIMESTAMP,
    location TEXT,
    supplier_id INTEGER,
    ai_risk_score DECIMAL(3, 2),
    ai_fraud_probability DECIMAL(3, 2),
    ai_recommended_action VARCHAR(50),
    ai_confidence DECIMAL(3, 2),
    demand_forecast_id UUID,
    fraud_flags JSONB DEFAULT '[]',
    manual_review_required BOOLEAN DEFAULT false,
    reviewed_by UUID,
    reviewed_at TIMESTAMP,
    source VARCHAR(30) DEFAULT 'web',
    source_reference VARCHAR(100),
    customer_notes TEXT,
    internal_notes TEXT,
    created_by UUID,
    updated_by UUID,
    ip_address VARCHAR(45),
    user_agent TEXT,
    assigned_employee_id BIGINT,
    embedding JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO orders (order_number, customer_id, total_amount, status, shipping_address, expected_delivery, location, supplier_id) VALUES
('ORD-2026-0001', 1, 1500.00, 'processing', '{"street": "456 Innovation Drive", "city": "San Jose", "state": "CA"}', CURRENT_TIMESTAMP - INTERVAL '3 days', 'San Jose', 1),
('ORD-2026-0002', 2, 450.50, 'created', '{"street": "321 Restaurant Row", "city": "Berkeley", "state": "CA"}', CURRENT_TIMESTAMP - INTERVAL '1 day', 'Berkeley', 2),
('ORD-2026-0003', 1, 89.99, 'delivered', '{"street": "456 Innovation Drive", "city": "San Jose", "state": "CA"}', CURRENT_TIMESTAMP + INTERVAL '2 days', 'San Jose', 1),
('ORD-2026-0100', 2, 1200.00, 'processing', '{"street": "123 Port Ave", "city": "Chennai", "state": "TN"}', CURRENT_TIMESTAMP - INTERVAL '4 days', 'Chennai', 3);

CREATE TABLE suppliers (
    supplier_id SERIAL PRIMARY KEY,
    supplier_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    contact_name VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    location TEXT,
    rating DECIMAL(3, 2) DEFAULT 5.0,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO suppliers (supplier_code, name, category, location) VALUES
('SUP-001', 'Tech Solutions', 'Electronics', 'San Jose'),
('SUP-002', 'Green Grocers Ltd', 'Perishables', 'Berkeley'),
('SUP-003', 'ABC Cement', 'Construction', 'Chennai');

CREATE TABLE escalation_tickets (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES orders(order_id) ON DELETE CASCADE,
  issue TEXT,
  priority TEXT,
  status TEXT DEFAULT 'OPEN',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



CREATE TABLE order_status_history (
    history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id INTEGER REFERENCES orders(order_id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    changed_by UUID,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ai_triggered BOOLEAN DEFAULT false,
    ai_decision_id UUID,
    reason TEXT,
    metadata JSONB DEFAULT '{}',
    ip_address VARCHAR(45)
);

CREATE TABLE order_risk_assessments (
    assessment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id INTEGER REFERENCES orders(order_id) ON DELETE CASCADE,
    overall_score DECIMAL(3, 2) NOT NULL,
    fraud_probability DECIMAL(3, 2),
    credit_risk DECIMAL(3, 2),
    fulfillment_risk DECIMAL(3, 2),
    risk_factors JSONB NOT NULL,
    ml_features JSONB,
    recommendation VARCHAR(50),
    suggested_action VARCHAR(50),
    auto_approve BOOLEAN DEFAULT false,
    hold_reason VARCHAR(100),
    model_version VARCHAR(20),
    assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id INTEGER REFERENCES orders(order_id),
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(30) DEFAULT 'pending',
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    transaction_id VARCHAR(255),
    gateway_response JSONB,
    fraud_score DECIMAL(3, 2),
    risk_level VARCHAR(20),
    avs_result VARCHAR(10),
    cvv_result VARCHAR(10),
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =====================================================
-- 4. EVENTS TABLE
-- =====================================================
CREATE TABLE events (
    event_id SERIAL PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL CHECK (event_type IN ('delivery', 'pickup', 'maintenance', 'meeting', 'training', 'incident', 'inspection', 'other')),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location TEXT,
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'delayed')),
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
    order_id INTEGER REFERENCES orders(order_id) ON DELETE SET NULL,
    created_by INTEGER REFERENCES users(user_id),
    ai_risk_score DECIMAL(5, 2),
    ai_recommendations TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample events
INSERT INTO events (event_type, title, description, location, location_lat, location_lng, start_time, end_time, status, priority, order_id, created_by, ai_risk_score, ai_recommendations) VALUES
('delivery', 'Electronics Delivery - Tech Solutions', 'Deliver high-value electronics package', '456 Innovation Drive, San Jose, CA', 37.3382, -121.8863, '2026-01-05 15:00:00', '2026-01-05 16:00:00', 'in_progress', 'high', 1, 2, 3.5, 'Route optimized. Weather conditions favorable. Driver experienced with fragile cargo.'),
('pickup', 'Fresh Produce Pickup', 'Urgent pickup of perishable goods', '789 Fresh Market St, Oakland, CA', 37.8044, -122.2712, '2026-01-05 11:00:00', '2026-01-05 11:30:00', 'completed', 'critical', 2, 2, 2.1, 'Time-sensitive delivery completed successfully.'),
('maintenance', 'Fleet Vehicle Inspection', 'Routine maintenance check for delivery van #DV-003', 'Fleet Maintenance Center, Fremont, CA', 37.5485, -121.9886, '2026-01-06 09:00:00', '2026-01-06 11:00:00', 'scheduled', 'normal', NULL, 1, 1.5, 'Regular maintenance. No critical issues detected.'),
('incident', 'Minor Traffic Delay', 'Delivery delayed due to highway construction', 'Highway 101 South, CA', 37.4419, -122.1430, '2026-01-05 13:30:00', '2026-01-05 14:00:00', 'completed', 'high', 1, 3, 6.8, 'Alternative route suggested. Minimal delay expected.'),
('meeting', 'Weekly Operations Review', 'Review weekly delivery metrics and performance', 'Main Office Conference Room', NULL, NULL, '2026-01-06 10:00:00', '2026-01-06 11:00:00', 'scheduled', 'normal', NULL, 2, NULL, NULL);

-- =====================================================
-- 5. EVENT_ASSIGNMENTS TABLE (Many-to-Many)
-- =====================================================
CREATE TABLE event_assignments (
    assignment_id SERIAL PRIMARY KEY,
    event_id INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES employees(employee_id) ON DELETE CASCADE,
    role VARCHAR(100),
    status VARCHAR(50) DEFAULT 'assigned' CHECK (status IN ('assigned', 'accepted', 'declined', 'completed')),
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, employee_id)
);

-- Insert sample event assignments
INSERT INTO event_assignments (event_id, employee_id, role, status) VALUES
(1, 1, 'Primary Driver', 'accepted'),
(2, 2, 'Primary Driver', 'completed'),
(3, 5, 'Maintenance Technician', 'assigned'),
(4, 1, 'Affected Driver', 'completed'),
(5, 1, 'Participant', 'assigned'),
(5, 2, 'Participant', 'assigned'),
(5, 3, 'Participant', 'assigned');

-- =====================================================
-- 6. SILENT_RISKS TABLE
-- =====================================================
CREATE TABLE silent_risks (
    risk_id SERIAL PRIMARY KEY,
    event_id INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(order_id) ON DELETE SET NULL,
    risk_type VARCHAR(100) NOT NULL CHECK (risk_type IN ('delay', 'route_deviation', 'weather', 'vehicle_issue', 'driver_fatigue', 'traffic', 'security', 'customer_issue', 'other')),
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    risk_score DECIMAL(5, 2) NOT NULL,
    description TEXT NOT NULL,
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ai_analysis TEXT,
    ai_recommendations TEXT,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'monitoring', 'mitigated', 'resolved', 'escalated')),
    resolved_at TIMESTAMP,
    resolved_by INTEGER REFERENCES users(user_id),
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample silent risks
INSERT INTO silent_risks (event_id, order_id, risk_type, severity, risk_score, description, ai_analysis, ai_recommendations, status) VALUES
(1, 1, 'traffic', 'medium', 6.8, 'Heavy traffic detected on primary route', 'Traffic congestion identified on Highway 101. Current delay estimate: 15-20 minutes. Alternative routes available via Highway 280.', 'Suggest rerouting via Highway 280 to avoid congestion. Notify customer of potential 10-minute delay. Monitor traffic conditions continuously.', 'active'),
(2, 2, 'weather', 'low', 3.2, 'Light rain forecasted during delivery window', 'Weather forecast shows light precipitation (40% chance) between 11:00-13:00. Road conditions expected to remain safe.', 'Standard wet weather driving protocols recommended. No significant impact expected on delivery timeline.', 'monitoring'),
(4, 1, 'delay', 'high', 8.5, 'Significant route deviation due to construction', 'Highway construction causing 25-minute delay. Driver currently using alternative route. Delivery window may be exceeded.', 'Contact customer immediately to update ETA. Consider priority adjustment for next delivery. Document delay reason for customer records.', 'resolved'),
(NULL, 3, 'driver_fatigue', 'high', 7.9, 'Driver approaching maximum continuous drive time', 'Driver has been on route for 6.5 hours. Regulations require break within next 30 minutes.', 'Schedule mandatory rest break at next safe location. Reassign remaining deliveries to backup driver if necessary. Update dispatch schedule.', 'active'),
(NULL, NULL, 'vehicle_issue', 'critical', 9.2, 'Fleet vehicle DV-003 showing engine warning light', 'Vehicle diagnostics indicate potential engine issue. Oil pressure sensor reading abnormal. Vehicle currently in use for non-critical delivery.', 'Immediately pull vehicle from service after current delivery. Schedule emergency maintenance inspection. Reassign driver to backup vehicle.', 'escalated');

-- =====================================================
-- 7. ALERTS TABLE
-- =====================================================
CREATE TABLE alerts (
    alert_id SERIAL PRIMARY KEY,
    alert_type VARCHAR(100) NOT NULL CHECK (alert_type IN ('risk', 'delay', 'incident', 'system', 'compliance', 'security', 'maintenance', 'other')),
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('info', 'low', 'medium', 'high', 'critical')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    event_id INTEGER REFERENCES events(event_id) ON DELETE SET NULL,
    order_id INTEGER REFERENCES orders(order_id) ON DELETE SET NULL,
    risk_id INTEGER REFERENCES silent_risks(risk_id) ON DELETE SET NULL,
    assigned_to INTEGER REFERENCES users(user_id),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved', 'dismissed')),
    acknowledged_at TIMESTAMP,
    acknowledged_by INTEGER REFERENCES users(user_id),
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample alerts
INSERT INTO alerts (alert_type, severity, title, message, event_id, order_id, risk_id, assigned_to, status) VALUES
('risk', 'high', 'Traffic Delay Alert', 'Heavy traffic detected on delivery route ORD001. Estimated 15-20 minute delay.', 1, 1, 1, 2, 'acknowledged'),
('risk', 'critical', 'Vehicle Maintenance Required', 'Fleet vehicle DV-003 showing engine warning. Immediate inspection required.', NULL, NULL, 5, 1, 'active'),
('delay', 'medium', 'Delivery Window Update', 'Order ORD002 may arrive 10 minutes past estimated time due to weather conditions.', 2, 2, 2, 2, 'resolved'),
('risk', 'high', 'Driver Fatigue Warning', 'Driver approaching maximum continuous drive time. Break required within 30 minutes.', NULL, 3, 4, 2, 'active'),
('incident', 'medium', 'Route Deviation Reported', 'Driver deviated from planned route due to construction. Customer notified.', 4, 1, 3, 2, 'resolved');

-- =====================================================
-- 8. ALERT_ACTIONS TABLE
-- =====================================================
CREATE TABLE alert_actions (
    action_id SERIAL PRIMARY KEY,
    alert_id INTEGER REFERENCES alerts(alert_id) ON DELETE CASCADE,
    action_type VARCHAR(100) NOT NULL CHECK (action_type IN ('notification_sent', 'email_sent', 'sms_sent', 'escalated', 'reassigned', 'route_changed', 'customer_notified', 'other')),
    action_description TEXT,
    performed_by INTEGER REFERENCES users(user_id),
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample alert actions
INSERT INTO alert_actions (alert_id, action_type, action_description, performed_by) VALUES
(1, 'notification_sent', 'Push notification sent to manager dashboard', 2),
(1, 'customer_notified', 'Customer notified of potential delay via SMS', 2),
(2, 'escalated', 'Alert escalated to maintenance supervisor', 1),
(2, 'sms_sent', 'Emergency SMS sent to maintenance team', 1),
(3, 'email_sent', 'Email notification sent to operations team', 2),
(5, 'route_changed', 'Alternative route calculated and assigned', 2);

-- =====================================================
-- 9. DAILY_SUMMARIES TABLE
-- =====================================================
CREATE TABLE daily_summaries (
    summary_id SERIAL PRIMARY KEY,
    summary_date DATE NOT NULL UNIQUE,
    total_orders INTEGER DEFAULT 0,
    completed_orders INTEGER DEFAULT 0,
    pending_orders INTEGER DEFAULT 0,
    cancelled_orders INTEGER DEFAULT 0,
    total_events INTEGER DEFAULT 0,
    completed_events INTEGER DEFAULT 0,
    active_risks INTEGER DEFAULT 0,
    critical_risks INTEGER DEFAULT 0,
    total_alerts INTEGER DEFAULT 0,
    active_employees INTEGER DEFAULT 0,
    ai_generated_summary TEXT,
    ai_insights TEXT,
    ai_recommendations TEXT,
    key_metrics JSONB,
    performance_score DECIMAL(5, 2),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample daily summaries
INSERT INTO daily_summaries (summary_date, total_orders, completed_orders, pending_orders, cancelled_orders, total_events, completed_events, active_risks, critical_risks, total_alerts, active_employees, ai_generated_summary, ai_insights, ai_recommendations, key_metrics, performance_score) VALUES
('2026-01-04', 8, 6, 1, 1, 12, 10, 2, 0, 8, 5, 
'January 4, 2026 - Operations Summary: Successfully completed 6 out of 8 orders with 75% on-time delivery rate. Two minor incidents reported and resolved. Overall fleet utilization at 82%.', 
'Peak delivery times occurred between 10AM-2PM. Route efficiency improved by 12% compared to previous week. Driver performance metrics remain strong with average rating of 4.6/5.0.', 
'Consider adding one additional driver during peak hours (10AM-2PM) to improve delivery capacity. Implement predictive maintenance schedule for vehicles showing minor warnings.', 
'{"avg_delivery_time": "45 min", "fuel_efficiency": "28 mpg", "customer_satisfaction": "4.6/5.0", "route_optimization": "92%"}', 
87.5),
('2026-01-05', 5, 1, 3, 1, 5, 2, 3, 1, 5, 4, 
'January 5, 2026 - Current Operations: 3 orders in progress, 1 completed, 1 cancelled. Active monitoring of 3 risk factors including traffic delays and vehicle maintenance alert. Operations team responding effectively to real-time challenges.', 
'Traffic patterns showing increased congestion on Highway 101 corridor. One critical vehicle maintenance issue identified requiring immediate attention. Driver fatigue monitoring system functioning properly.', 
'Immediate action required: Vehicle DV-003 maintenance. Recommend proactive customer communication for orders potentially affected by traffic delays. Schedule driver rotation to prevent fatigue-related risks.', 
'{"current_active_deliveries": 3, "avg_response_time": "8 min", "risk_mitigation_rate": "85%", "system_uptime": "99.8%"}', 
82.0);

-- =====================================================
-- 10. INVENTORY MODEL AND AGI EXTENSIONS
-- =====================================================
CREATE TABLE inventory (
    inventory_id SERIAL PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(100),
    current_stock INTEGER DEFAULT 0,
    available_quantity INTEGER DEFAULT 0,
    reserved_quantity INTEGER DEFAULT 0,
    reorder_threshold INTEGER DEFAULT 10,
    auto_reorder_enabled BOOLEAN DEFAULT false,
    price DECIMAL(10, 2) DEFAULT 0.00,
    gst DECIMAL(10, 2) DEFAULT 0.00,
    final_price DECIMAL(10, 2) DEFAULT 0.00,
    cost DECIMAL(10, 2) DEFAULT 0.00,
    supplier_name VARCHAR(255) DEFAULT 'Unknown Supplier',
    location VARCHAR(255),
    demand_forecast JSONB DEFAULT '{}',
    seasonality_factor DECIMAL(3, 2) DEFAULT 1.00,
    lead_time_days INTEGER DEFAULT 7,
    status VARCHAR(50) DEFAULT 'In Stock' CHECK (status IN ('In Stock', 'Low Stock', 'Out of Stock', 'Discontinued')),
    embedding JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO inventory (product_name, sku, category, current_stock, reorder_threshold, auto_reorder_enabled, price, cost, supplier_name, location) VALUES
('AGI Autopilot Chip NV-1', 'CHIP-NV1-001', 'Electronics', 50, 15, true, 450.00, 300.00, 'Nvidia Core', 'Zone A-1'),
('Drone Battery Pack X100', 'BATT-X100-002', 'Power', 5, 20, false, 85.00, 45.00, 'EnergyWorks', 'Zone B-2'),
('Logistics Scanner V2', 'SCAN-V2-003', 'Hardware', 120, 25, true, 150.00, 90.00, 'Tech Solutions', 'Zone C-4'),
('Warehouse Robot Wheel Set', 'WHEEL-R01-004', 'Parts', 8, 10, true, 45.00, 20.00, 'RoboMech', 'Zone D-1');

CREATE TABLE supplier_performance (
    performance_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_name VARCHAR(255) UNIQUE NOT NULL,
    total_orders INTEGER DEFAULT 0,
    on_time_deliveries INTEGER DEFAULT 0,
    quality_score DECIMAL(3, 2) DEFAULT 5.00,
    avg_lead_time DECIMAL(5, 2),
    price_volatility DECIMAL(5, 2),
    reliability_score DECIMAL(3, 2) DEFAULT 1.00,
    risk_category VARCHAR(50) DEFAULT 'low' CHECK (risk_category IN ('low', 'medium', 'high', 'critical')),
    last_order_date TIMESTAMP,
    last_evaluation_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    performance_history JSONB DEFAULT '[]',
    seasonal_reliability JSONB DEFAULT '{}',
    location TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO supplier_performance (supplier_name, location) VALUES
('Tech Solutions', 'San Jose'),
('Green Grocers Ltd', 'Berkeley'),
('ABC Cement', 'Chennai');


CREATE TABLE inventory_history (
    history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id INTEGER REFERENCES inventory(inventory_id) ON DELETE CASCADE,
    transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN ('restock', 'consumption', 'adjustment', 'initial', 'return', 'disposal')),
    quantity_change INTEGER NOT NULL,
    quantity_before INTEGER NOT NULL,
    quantity_after INTEGER NOT NULL,
    unit_cost DECIMAL(10, 2),
    total_cost DECIMAL(12, 2),
    reference_type VARCHAR(50),
    reference_id VARCHAR(255),
    notes TEXT,
    agi_decision_id UUID,
    confidence_score DECIMAL(3, 2),
    decision_rationale JSONB,
    performed_by INTEGER,
    ip_address VARCHAR(45),
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE low_stock_alerts (
    alert_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id INTEGER REFERENCES inventory(inventory_id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved', 'ignored')),
    severity VARCHAR(20),
    quantity INTEGER NOT NULL,
    reorder_threshold INTEGER NOT NULL,
    recommended_quantity INTEGER,
    recommended_supplier VARCHAR(255),
    estimated_demand INTEGER,
    urgency_score DECIMAL(3, 2),
    resolved_by INTEGER,
    resolved_at TIMESTAMP,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE agi_decisions (
    decision_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_type VARCHAR(50) NOT NULL,
    inventory_id INTEGER REFERENCES inventory(inventory_id) ON DELETE CASCADE,
    context JSONB NOT NULL,
    recommended_action JSONB NOT NULL,
    confidence_score DECIMAL(3, 2) NOT NULL,
    executed BOOLEAN DEFAULT false,
    executed_at TIMESTAMP,
    outcome JSONB,
    success_rating INTEGER,
    agent_name VARCHAR(100) NOT NULL,
    agent_version VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- CREATE INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_employees_code ON employees(employee_code);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_orders_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_events_start_time ON events(start_time);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_order ON events(order_id);
CREATE INDEX idx_silent_risks_status ON silent_risks(status);
CREATE INDEX idx_silent_risks_severity ON silent_risks(severity);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_severity ON alerts(severity);
CREATE INDEX idx_daily_summaries_date ON daily_summaries(summary_date);

-- =====================================================
-- CREATE UPDATE TIMESTAMP TRIGGER
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_silent_risks_updated_at BEFORE UPDATE ON silent_risks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_supplier_performance_updated_at BEFORE UPDATE ON supplier_performance
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 11. ORDER ITEMS DEPENDENT
-- =====================================================
CREATE TABLE order_items (
    item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id INTEGER REFERENCES orders(order_id) ON DELETE CASCADE,
    inventory_item_id INTEGER REFERENCES inventory(inventory_id),
    sku VARCHAR(100) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL,
    quantity_fulfilled INTEGER DEFAULT 0,
    quantity_returned INTEGER DEFAULT 0,
    unit_price DECIMAL(10, 2) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    total_price DECIMAL(12, 2) NOT NULL,
    warehouse_location VARCHAR(100),
    picked_at TIMESTAMP,
    packed_at TIMESTAMP,
    picked_by UUID,
    packed_by UUID,
    fulfillment_status VARCHAR(30) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 12. AUDIT AND AI TABLES
-- =====================================================

CREATE TABLE audit_logs (
    audit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(255),
    action VARCHAR(50) NOT NULL,
    user_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    user_email VARCHAR(255),
    user_role VARCHAR(50),
    changes JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    retention_expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE knowledge_base (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'general',
    tags TEXT[] DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    embedding TEXT, -- Stores JSON stringified vector
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_operation_logs (
    log_id SERIAL PRIMARY KEY,
    correlation_id VARCHAR(100) UNIQUE NOT NULL,
    query TEXT NOT NULL,
    retrieval_method VARCHAR(50),
    sql_query JSONB,
    embedding_query TEXT,
    llm_response JSONB,
    tokens_used INTEGER DEFAULT 0,
    latency_ms INTEGER,
    user_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sales_predictions (
    prediction_id SERIAL PRIMARY KEY,
    prediction_type VARCHAR(50) NOT NULL,
    target_date DATE NOT NULL,
    product_id INTEGER REFERENCES inventory(inventory_id) ON DELETE CASCADE,
    predicted_quantity DECIMAL(10, 2) NOT NULL,
    confidence_score DECIMAL(5, 2) NOT NULL,
    prediction_method VARCHAR(50) NOT NULL,
    data_window_days INTEGER DEFAULT 30,
    actual_quantity DECIMAL(10, 2),
    accuracy_score DECIMAL(5, 2),
    is_advisory BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indices for AI tables
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_knowledge_category ON knowledge_base(category);
CREATE INDEX idx_ai_logs_correlation ON ai_operation_logs(correlation_id);
CREATE INDEX idx_sales_predictions_date ON sales_predictions(target_date);

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================
-- Run these to verify data was inserted correctly:

-- SELECT COUNT(*) as user_count FROM users;
-- SELECT COUNT(*) as employee_count FROM employees;
-- SELECT COUNT(*) as order_count FROM orders;
-- SELECT COUNT(*) as event_count FROM events;
-- SELECT COUNT(*) as risk_count FROM silent_risks;
-- SELECT COUNT(*) as alert_count FROM alerts;
-- SELECT COUNT(*) as summary_count FROM daily_summaries;
