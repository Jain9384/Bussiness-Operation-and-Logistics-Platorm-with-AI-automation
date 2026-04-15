const pool = require('../config/dbPool');

// =====================================================
// 4. EVENT CONTROLLER
// =====================================================
const eventController = {
    // CREATE - Create new event
    async createEvent(req, res) {
        try {
            const {
                event_type, title, description, location, location_lat, location_lng,
                start_time, end_time, priority, order_id, created_by,
                ai_risk_score, ai_recommendations
            } = req.body;

            const result = await pool.query(
                `INSERT INTO events (event_type, title, description, location, location_lat, location_lng, start_time, end_time, priority, order_id, created_by, ai_risk_score, ai_recommendations)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING *`,
                [event_type, title, description, location, location_lat, location_lng, start_time, end_time, priority, order_id, created_by, ai_risk_score, ai_recommendations]
            );

            res.status(201).json({ success: true, data: result.rows[0] });
        } catch (error) {
            console.error('Error creating event:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // READ - Get all events
    async getAllEvents(req, res) {
        try {
            const { status, event_type, start_date, end_date } = req.query;

            let query = `
        SELECT e.*, o.order_number, u.full_name as created_by_name
        FROM events e
        LEFT JOIN orders o ON e.order_id = o.order_id
        LEFT JOIN users u ON e.created_by = u.user_id
        WHERE 1=1
      `;

            const params = [];
            let paramCount = 1;

            if (status) {
                query += ` AND e.status = $${paramCount}`;
                params.push(status);
                paramCount++;
            }

            if (event_type) {
                query += ` AND e.event_type = $${paramCount}`;
                params.push(event_type);
                paramCount++;
            }

            if (start_date) {
                query += ` AND e.start_time >= $${paramCount}`;
                params.push(start_date);
                paramCount++;
            }

            if (end_date) {
                query += ` AND e.start_time <= $${paramCount}`;
                params.push(end_date);
                paramCount++;
            }

            query += ` ORDER BY e.start_time DESC`;

            const result = await pool.query(query, params);
            res.status(200).json({ success: true, data: result.rows });
        } catch (error) {
            console.error('Error fetching events:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // READ - Get event by ID with assignments
    async getEventById(req, res) {
        try {
            const { id } = req.params;

            const eventResult = await pool.query(
                `SELECT e.*, o.order_number, u.full_name as created_by_name
         FROM events e
         LEFT JOIN orders o ON e.order_id = o.order_id
         LEFT JOIN users u ON e.created_by = u.user_id
         WHERE e.event_id = $1`,
                [id]
            );

            if (eventResult.rows.length === 0) {
                return res.status(404).json({ success: false, error: 'Event not found' });
            }

            const assignmentsResult = await pool.query(
                `SELECT ea.*, emp.first_name || ' ' || emp.last_name as employee_name
         FROM event_assignments ea
         JOIN employees emp ON ea.employee_id = emp.employee_id
         WHERE ea.event_id = $1`,
                [id]
            );

            const event = eventResult.rows[0];
            event.assignments = assignmentsResult.rows;

            res.status(200).json({ success: true, data: event });
        } catch (error) {
            console.error('Error fetching event:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // UPDATE - Update event
    async updateEvent(req, res) {
        try {
            const { id } = req.params;
            const { status, priority, ai_risk_score, ai_recommendations } = req.body;

            const result = await pool.query(
                `UPDATE events 
         SET status = COALESCE($1, status),
             priority = COALESCE($2, priority),
             ai_risk_score = COALESCE($3, ai_risk_score),
             ai_recommendations = COALESCE($4, ai_recommendations),
             updated_at = CURRENT_TIMESTAMP
         WHERE event_id = $5
         RETURNING *`,
                [status, priority, ai_risk_score, ai_recommendations, id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ success: false, error: 'Event not found' });
            }

            res.status(200).json({ success: true, data: result.rows[0] });
        } catch (error) {
            console.error('Error updating event:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // DELETE - Cancel event
    async cancelEvent(req, res) {
        try {
            const { id } = req.params;

            const result = await pool.query(
                `UPDATE events 
         SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
         WHERE event_id = $1
         RETURNING *`,
                [id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ success: false, error: 'Event not found' });
            }

            res.status(200).json({ success: true, message: 'Event cancelled', data: result.rows[0] });
        } catch (error) {
            console.error('Error cancelling event:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};

module.exports = eventController;
