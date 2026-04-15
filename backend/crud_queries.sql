-- =====================================================
-- CRUD OPERATIONS FOR ALL TABLES
-- =====================================================

-- =====================================================
-- 1. USERS - CRUD OPERATIONS
-- =====================================================

-- CREATE (Insert new user)
INSERT INTO users (email, password_hash, full_name, role, phone, firebase_uid, is_active)
VALUES ('newuser@logistics.com', '$2b$10$hashedpassword', 'New User', 'operator', '+1234567899', 'firebase_uid_new', true)
RETURNING *;

-- READ (Get all users)
SELECT * FROM users WHERE is_active = true ORDER BY created_at DESC;

-- READ (Get single user by ID)
SELECT * FROM users WHERE user_id = 1;

-- READ (Get user by email)
SELECT * FROM users WHERE email = 'admin@logistics.com';

-- UPDATE (Update user details)
UPDATE users 
SET full_name = 'Updated Name', phone = '+9876543210', updated_at = CURRENT_TIMESTAMP
WHERE user_id = 1
RETURNING *;

-- UPDATE (Change user role)
UPDATE users 
SET role = 'manager', updated_at = CURRENT_TIMESTAMP
WHERE user_id = 3
RETURNING *;

-- DELETE (Soft delete - deactivate user)
UPDATE users 
SET is_active = false, updated_at = CURRENT_TIMESTAMP
WHERE user_id = 5
RETURNING *;

-- DELETE (Hard delete - use with caution!)
DELETE FROM users WHERE user_id = 999;

-- =====================================================
-- 2. EMPLOYEES - CRUD OPERATIONS
-- =====================================================

-- CREATE (Insert new employee)
INSERT INTO employees (user_id, employee_code, first_name, last_name, email, phone, department, position, status, hire_date, emergency_contact_name, emergency_contact_phone)
VALUES (NULL, 'EMP006', 'Alice', 'Cooper', 'alice.cooper@logistics.com', '+1234567810', 'Operations', 'Driver', 'active', '2026-01-05', 'Bob Cooper', '+1234567811')
RETURNING *;

-- READ (Get all active employees)
SELECT * FROM employees WHERE status = 'active' ORDER BY last_name, first_name;

-- READ (Get employee by ID with user info)
SELECT e.*, u.email as user_email, u.role as user_role
FROM employees e
LEFT JOIN users u ON e.user_id = u.user_id
WHERE e.employee_id = 1;

-- READ (Get employees by department)
SELECT * FROM employees WHERE department = 'Operations' AND status = 'active';

-- UPDATE (Update employee details)
UPDATE employees 
SET phone = '+1111111111', position = 'Lead Driver', updated_at = CURRENT_TIMESTAMP
WHERE employee_id = 1
RETURNING *;

-- UPDATE (Change employee status)
UPDATE employees 
SET status = 'on_leave', updated_at = CURRENT_TIMESTAMP
WHERE employee_id = 5
RETURNING *;

-- DELETE (Soft delete - mark as terminated)
UPDATE employees 
SET status = 'terminated', updated_at = CURRENT_TIMESTAMP
WHERE employee_id = 999;

-- DELETE (Hard delete)
DELETE FROM employees WHERE employee_id = 999;

-- =====================================================
-- 3. ORDERS - CRUD OPERATIONS
-- =====================================================

-- CREATE (Insert new order)
INSERT INTO orders (order_number, customer_name, customer_phone, customer_email, pickup_address, pickup_lat, pickup_lng, delivery_address, delivery_lat, delivery_lng, status, priority, package_type, weight_kg, estimated_delivery_time, notes)
VALUES ('ORD006', 'ABC Corporation', '+1555002001', 'orders@abc.com', '123 Main St, CA', 37.7749, -122.4194, '456 Oak Ave, CA', 37.8044, -122.2712, 'pending', 'normal', 'Documents', 2.5, '2026-01-06 15:00:00', 'Express delivery requested')
RETURNING *;

-- READ (Get all orders)
SELECT o.*, e.first_name || ' ' || e.last_name as assigned_driver
FROM orders o
LEFT JOIN employees e ON o.assigned_employee_id = e.employee_id
ORDER BY o.created_at DESC;

-- READ (Get order by ID)
SELECT * FROM orders WHERE order_id = 1;

-- READ (Get orders by status)
SELECT * FROM orders WHERE status = 'in_transit' ORDER BY estimated_delivery_time;

-- READ (Get orders by priority)
SELECT * FROM orders WHERE priority IN ('high', 'urgent') AND status != 'delivered' ORDER BY priority DESC, estimated_delivery_time;

-- READ (Get orders for specific employee)
SELECT o.* FROM orders o WHERE o.assigned_employee_id = 1 AND o.status IN ('assigned', 'in_transit');

-- UPDATE (Update order status)
UPDATE orders 
SET status = 'in_transit', updated_at = CURRENT_TIMESTAMP
WHERE order_id = 3
RETURNING *;

-- UPDATE (Assign order to employee)
UPDATE orders 
SET assigned_employee_id = 2, status = 'assigned', updated_at = CURRENT_TIMESTAMP
WHERE order_id = 3
RETURNING *;

-- UPDATE (Mark order as delivered)
UPDATE orders 
SET status = 'delivered', actual_delivery_time = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
WHERE order_id = 1
RETURNING *;

-- DELETE (Cancel order)
UPDATE orders 
SET status = 'cancelled', notes = COALESCE(notes || ' | ', '') || 'Cancelled by customer request', updated_at = CURRENT_TIMESTAMP
WHERE order_id = 5
RETURNING *;

-- DELETE (Hard delete - use with caution!)
DELETE FROM orders WHERE order_id = 999;

-- =====================================================
-- 4. EVENTS - CRUD OPERATIONS
-- =====================================================

-- CREATE (Insert new event)
INSERT INTO events (event_type, title, description, location, location_lat, location_lng, start_time, end_time, status, priority, order_id, created_by, ai_risk_score, ai_recommendations)
VALUES ('delivery', 'New Package Delivery', 'Deliver package to customer', '123 Test St, CA', 37.7749, -122.4194, '2026-01-06 14:00:00', '2026-01-06 15:00:00', 'scheduled', 'normal', 3, 2, 2.5, 'Standard delivery route. No significant risks detected.')
RETURNING *;

-- READ (Get all events)
SELECT e.*, o.order_number, u.full_name as created_by_name
FROM events e
LEFT JOIN orders o ON e.order_id = o.order_id
LEFT JOIN users u ON e.created_by = u.user_id
ORDER BY e.start_time DESC;

-- READ (Get event by ID with all related data)
SELECT e.*, 
       o.order_number, 
       o.customer_name,
       u.full_name as created_by_name,
       json_agg(json_build_object(
           'employee_id', emp.employee_id,
           'name', emp.first_name || ' ' || emp.last_name,
           'role', ea.role,
           'status', ea.status
       )) as assigned_employees
FROM events e
LEFT JOIN orders o ON e.order_id = o.order_id
LEFT JOIN users u ON e.created_by = u.user_id
LEFT JOIN event_assignments ea ON e.event_id = ea.event_id
LEFT JOIN employees emp ON ea.employee_id = emp.employee_id
WHERE e.event_id = 1
GROUP BY e.event_id, o.order_number, o.customer_name, u.full_name;

-- READ (Get upcoming events)
SELECT * FROM events 
WHERE start_time > CURRENT_TIMESTAMP 
AND status IN ('scheduled', 'in_progress')
ORDER BY start_time;

-- READ (Get events by type and date range)
SELECT * FROM events 
WHERE event_type = 'delivery' 
AND start_time BETWEEN '2026-01-05' AND '2026-01-06'
ORDER BY start_time;

-- READ (Get high-risk events)
SELECT * FROM events 
WHERE ai_risk_score > 5.0 
AND status != 'completed'
ORDER BY ai_risk_score DESC;

-- UPDATE (Update event status)
UPDATE events 
SET status = 'in_progress', updated_at = CURRENT_TIMESTAMP
WHERE event_id = 1
RETURNING *;

-- UPDATE (Complete event)
UPDATE events 
SET status = 'completed', end_time = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
WHERE event_id = 2
RETURNING *;

-- UPDATE (Update AI risk assessment)
UPDATE events 
SET ai_risk_score = 7.5, ai_recommendations = 'High traffic detected. Consider alternative route.', updated_at = CURRENT_TIMESTAMP
WHERE event_id = 1
RETURNING *;

-- DELETE (Cancel event)
UPDATE events 
SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
WHERE event_id = 999;

-- DELETE (Hard delete)
DELETE FROM events WHERE event_id = 999;

-- =====================================================
-- 5. EVENT_ASSIGNMENTS - CRUD OPERATIONS
-- =====================================================

-- CREATE (Assign employee to event)
INSERT INTO event_assignments (event_id, employee_id, role, status)
VALUES (1, 2, 'Backup Driver', 'assigned')
ON CONFLICT (event_id, employee_id) DO UPDATE 
SET role = EXCLUDED.role, status = EXCLUDED.status
RETURNING *;

-- READ (Get all assignments for an event)
SELECT ea.*, e.first_name || ' ' || e.last_name as employee_name, e.position
FROM event_assignments ea
JOIN employees e ON ea.employee_id = e.employee_id
WHERE ea.event_id = 5;

-- READ (Get all assignments for an employee)
SELECT ea.*, ev.title, ev.start_time, ev.status as event_status
FROM event_assignments ea
JOIN events ev ON ea.event_id = ev.event_id
WHERE ea.employee_id = 1
ORDER BY ev.start_time DESC;

-- UPDATE (Update assignment status)
UPDATE event_assignments 
SET status = 'accepted', assigned_at = CURRENT_TIMESTAMP
WHERE assignment_id = 1
RETURNING *;

-- DELETE (Remove assignment)
DELETE FROM event_assignments WHERE assignment_id = 999;

-- DELETE (Remove employee from event)
DELETE FROM event_assignments WHERE event_id = 1 AND employee_id = 2;

-- =====================================================
-- 6. SILENT_RISKS - CRUD OPERATIONS
-- =====================================================

-- CREATE (Insert new risk)
INSERT INTO silent_risks (event_id, order_id, risk_type, severity, risk_score, description, ai_analysis, ai_recommendations, status)
VALUES (1, 1, 'weather', 'low', 3.5, 'Light fog detected in delivery area', 'Visibility reduced to 0.5 miles. Road conditions remain safe. No significant impact expected.', 'Recommend reduced speed and increased following distance. Monitor weather updates.', 'active')
RETURNING *;

-- READ (Get all active risks)
SELECT sr.*, 
       e.title as event_title, 
       o.order_number,
       o.customer_name
FROM silent_risks sr
LEFT JOIN events e ON sr.event_id = e.event_id
LEFT JOIN orders o ON sr.order_id = o.order_id
WHERE sr.status = 'active'
ORDER BY sr.risk_score DESC, sr.detected_at DESC;

-- READ (Get risk by ID)
SELECT * FROM silent_risks WHERE risk_id = 1;

-- READ (Get risks by severity)
SELECT * FROM silent_risks 
WHERE severity IN ('high', 'critical') 
AND status = 'active'
ORDER BY risk_score DESC;

-- READ (Get risks for specific event)
SELECT * FROM silent_risks 
WHERE event_id = 1 
ORDER BY detected_at DESC;

-- READ (Get risks by type)
SELECT * FROM silent_risks 
WHERE risk_type = 'traffic' 
AND status IN ('active', 'monitoring')
ORDER BY risk_score DESC;

-- UPDATE (Update risk status)
UPDATE silent_risks 
SET status = 'monitoring', updated_at = CURRENT_TIMESTAMP
WHERE risk_id = 2
RETURNING *;

-- UPDATE (Resolve risk)
UPDATE silent_risks 
SET status = 'resolved', 
    resolved_at = CURRENT_TIMESTAMP, 
    resolved_by = 2, 
    resolution_notes = 'Issue resolved. Weather cleared up.',
    updated_at = CURRENT_TIMESTAMP
WHERE risk_id = 3
RETURNING *;

-- UPDATE (Escalate risk)
UPDATE silent_risks 
SET status = 'escalated', 
    severity = 'critical',
    updated_at = CURRENT_TIMESTAMP
WHERE risk_id = 5
RETURNING *;

-- DELETE (Hard delete)
DELETE FROM silent_risks WHERE risk_id = 999;

-- =====================================================
-- 7. ALERTS - CRUD OPERATIONS
-- =====================================================

-- CREATE (Insert new alert)
INSERT INTO alerts (alert_type, severity, title, message, event_id, order_id, risk_id, assigned_to, status)
VALUES ('delay', 'medium', 'Potential Delivery Delay', 'Order ORD003 may be delayed due to traffic conditions.', NULL, 3, NULL, 2, 'active')
RETURNING *;

-- READ (Get all active alerts)
SELECT a.*, 
       e.title as event_title,
       o.order_number,
       u.full_name as assigned_to_name,
       sr.risk_type
FROM alerts a
LEFT JOIN events e ON a.event_id = e.event_id
LEFT JOIN orders o ON a.order_id = o.order_id
LEFT JOIN users u ON a.assigned_to = u.user_id
LEFT JOIN silent_risks sr ON a.risk_id = sr.risk_id
WHERE a.status = 'active'
ORDER BY a.severity DESC, a.created_at DESC;

-- READ (Get alert by ID)
SELECT * FROM alerts WHERE alert_id = 1;

-- READ (Get alerts by severity)
SELECT * FROM alerts 
WHERE severity IN ('high', 'critical') 
AND status = 'active'
ORDER BY created_at DESC;

-- READ (Get alerts for specific user)
SELECT * FROM alerts 
WHERE assigned_to = 2 
AND status IN ('active', 'acknowledged')
ORDER BY severity DESC, created_at DESC;

-- READ (Get alerts with actions)
SELECT a.*, 
       json_agg(json_build_object(
           'action_type', aa.action_type,
           'description', aa.action_description,
           'performed_at', aa.performed_at,
           'performed_by', u.full_name
       )) as actions
FROM alerts a
LEFT JOIN alert_actions aa ON a.alert_id = aa.alert_id
LEFT JOIN users u ON aa.performed_by = u.user_id
WHERE a.alert_id = 1
GROUP BY a.alert_id;

-- UPDATE (Acknowledge alert)
UPDATE alerts 
SET status = 'acknowledged', 
    acknowledged_at = CURRENT_TIMESTAMP, 
    acknowledged_by = 2
WHERE alert_id = 1
RETURNING *;

-- UPDATE (Resolve alert)
UPDATE alerts 
SET status = 'resolved', 
    resolved_at = CURRENT_TIMESTAMP
WHERE alert_id = 3
RETURNING *;

-- UPDATE (Dismiss alert)
UPDATE alerts 
SET status = 'dismissed'
WHERE alert_id = 999;

-- DELETE (Hard delete)
DELETE FROM alerts WHERE alert_id = 999;

-- =====================================================
-- 8. ALERT_ACTIONS - CRUD OPERATIONS
-- =====================================================

-- CREATE (Log alert action)
INSERT INTO alert_actions (alert_id, action_type, action_description, performed_by)
VALUES (1, 'notification_sent', 'Push notification sent to mobile app', 2)
RETURNING *;

-- READ (Get all actions for an alert)
SELECT aa.*, u.full_name as performed_by_name
FROM alert_actions aa
LEFT JOIN users u ON aa.performed_by = u.user_id
WHERE aa.alert_id = 1
ORDER BY aa.performed_at DESC;

-- READ (Get recent actions)
SELECT aa.*, a.title as alert_title, u.full_name as performed_by_name
FROM alert_actions aa
JOIN alerts a ON aa.alert_id = a.alert_id
LEFT JOIN users u ON aa.performed_by = u.user_id
ORDER BY aa.performed_at DESC
LIMIT 50;

-- DELETE (Hard delete)
DELETE FROM alert_actions WHERE action_id = 999;

-- =====================================================
-- 9. DAILY_SUMMARIES - CRUD OPERATIONS
-- =====================================================

-- CREATE (Generate new daily summary)
INSERT INTO daily_summaries (
    summary_date, 
    total_orders, 
    completed_orders, 
    pending_orders, 
    cancelled_orders,
    total_events,
    completed_events,
    active_risks,
    critical_risks,
    total_alerts,
    active_employees,
    ai_generated_summary,
    ai_insights,
    ai_recommendations,
    key_metrics,
    performance_score
)
VALUES (
    '2026-01-06',
    10,
    7,
    2,
    1,
    15,
    12,
    3,
    1,
    6,
    5,
    'January 6, 2026 - Daily operations summary...',
    'Performance metrics show improvement in delivery times...',
    'Recommend additional vehicle maintenance checks...',
    '{"avg_delivery_time": "42 min", "fuel_efficiency": "29 mpg", "customer_satisfaction": "4.7/5.0"}',
    88.5
)
ON CONFLICT (summary_date) DO UPDATE
SET total_orders = EXCLUDED.total_orders,
    completed_orders = EXCLUDED.completed_orders,
    updated_at = CURRENT_TIMESTAMP
RETURNING *;

-- READ (Get all summaries)
SELECT * FROM daily_summaries ORDER BY summary_date DESC;

-- READ (Get summary by date)
SELECT * FROM daily_summaries WHERE summary_date = '2026-01-05';

-- READ (Get recent summaries)
SELECT * FROM daily_summaries 
WHERE summary_date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY summary_date DESC;

-- READ (Get summaries with specific performance threshold)
SELECT * FROM daily_summaries 
WHERE performance_score >= 85.0
ORDER BY performance_score DESC;

-- UPDATE (Update summary metrics)
UPDATE daily_summaries 
SET total_orders = 12,
    completed_orders = 9,
    performance_score = 90.0,
    updated_at = CURRENT_TIMESTAMP
WHERE summary_date = '2026-01-05'
RETURNING *;

-- UPDATE (Update AI analysis)
UPDATE daily_summaries 
SET ai_generated_summary = 'Updated summary text...',
    ai_insights = 'Updated insights...',
    ai_recommendations = 'Updated recommendations...',
    updated_at = CURRENT_TIMESTAMP
WHERE summary_date = '2026-01-05'
RETURNING *;

-- DELETE (Hard delete - use with caution!)
DELETE FROM daily_summaries WHERE summary_date = '2025-01-01';

-- =====================================================
-- COMPLEX QUERIES (Useful for dashboard and reports)
-- =====================================================

-- Get dashboard overview
SELECT 
    (SELECT COUNT(*) FROM orders WHERE status IN ('pending', 'assigned', 'in_transit')) as active_orders,
    (SELECT COUNT(*) FROM events WHERE status IN ('scheduled', 'in_progress')) as active_events,
    (SELECT COUNT(*) FROM silent_risks WHERE status = 'active') as active_risks,
    (SELECT COUNT(*) FROM alerts WHERE status = 'active') as active_alerts,
    (SELECT COUNT(*) FROM employees WHERE status = 'active') as active_employees;

-- Get employee workload
SELECT 
    e.employee_id,
    e.first_name || ' ' || e.last_name as employee_name,
    COUNT(DISTINCT o.order_id) as assigned_orders,
    COUNT(DISTINCT ea.event_id) as assigned_events,
    COUNT(DISTINCT CASE WHEN o.status = 'in_transit' THEN o.order_id END) as active_deliveries
FROM employees e
LEFT JOIN orders o ON e.employee_id = o.assigned_employee_id AND o.status IN ('assigned', 'in_transit')
LEFT JOIN event_assignments ea ON e.employee_id = ea.employee_id
WHERE e.status = 'active'
GROUP BY e.employee_id, e.first_name, e.last_name
ORDER BY assigned_orders DESC;

-- Get high-priority items requiring attention
SELECT 
    'Order' as item_type,
    o.order_number as item_id,
    o.priority as priority,
    o.customer_name as description,
    o.estimated_delivery_time as due_time
FROM orders o
WHERE o.status IN ('pending', 'assigned', 'in_transit') 
AND o.priority IN ('high', 'urgent')
UNION ALL
SELECT 
    'Risk' as item_type,
    'RISK-' || sr.risk_id as item_id,
    sr.severity as priority,
    sr.description,
    NULL as due_time
FROM silent_risks sr
WHERE sr.status = 'active' 
AND sr.severity IN ('high', 'critical')
ORDER BY priority DESC, due_time;

-- Get performance metrics for date range
SELECT 
    DATE(o.created_at) as date,
    COUNT(*) as total_orders,
    COUNT(CASE WHEN o.status = 'delivered' THEN 1 END) as delivered_orders,
    COUNT(CASE WHEN o.status = 'cancelled' THEN 1 END) as cancelled_orders,
    ROUND(AVG(EXTRACT(EPOCH FROM (o.actual_delivery_time - o.created_at))/60), 2) as avg_delivery_time_minutes
FROM orders o
WHERE o.created_at >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY DATE(o.created_at)
ORDER BY date DESC;
