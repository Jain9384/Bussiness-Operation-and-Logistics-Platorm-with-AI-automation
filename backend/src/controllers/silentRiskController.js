const pool = require('../config/dbPool');

// =====================================================
// 5. SILENT RISK CONTROLLER
// =====================================================
const silentRiskController = {
  // CREATE - Create new risk
  async createRisk(req, res) {
    try {
      const {
        event_id, order_id, risk_type, severity, risk_score,
        description, ai_analysis, ai_recommendations
      } = req.body;

      const result = await pool.query(
        `INSERT INTO silent_risks (event_id, order_id, risk_type, severity, risk_score, description, ai_analysis, ai_recommendations)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [event_id, order_id, risk_type, severity, risk_score, description, ai_analysis, ai_recommendations]
      );

      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (error) {
      console.error('Error creating risk:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // READ - Get all risks
  async getAllRisks(req, res) {
    try {
      const { status, severity } = req.query;

      let query = `
        SELECT sr.*, 
               e.title as event_title,
               o.order_number
        FROM silent_risks sr
        LEFT JOIN events e ON sr.event_id = e.event_id
        LEFT JOIN orders o ON sr.order_id = o.order_id
        WHERE 1=1
      `;

      const params = [];
      let paramCount = 1;

      if (status) {
        query += ` AND sr.status = $${paramCount}`;
        params.push(status);
        paramCount++;
      }

      if (severity) {
        query += ` AND sr.severity = $${paramCount}`;
        params.push(severity);
        paramCount++;
      }

      query += ` ORDER BY sr.risk_score DESC, sr.detected_at DESC`;

      const result = await pool.query(query, params);
      res.status(200).json({ success: true, data: result.rows });
    } catch (error) {
      console.error('Error fetching risks:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // READ - Get risk by ID
  async getRiskById(req, res) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT sr.*, 
                e.title as event_title,
                o.order_number,
                u.full_name as resolved_by_name
         FROM silent_risks sr
         LEFT JOIN events e ON sr.event_id = e.event_id
         LEFT JOIN orders o ON sr.order_id = o.order_id
         LEFT JOIN users u ON sr.resolved_by = u.user_id
         WHERE sr.risk_id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Risk not found' });
      }

      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (error) {
      console.error('Error fetching risk:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // UPDATE - Update risk status
  async updateRisk(req, res) {
    try {
      const { id } = req.params;
      const { status, severity, resolution_notes, resolved_by } = req.body;

      let query = `
        UPDATE silent_risks 
        SET status = COALESCE($1, status),
            severity = COALESCE($2, severity),
            resolution_notes = COALESCE($3, resolution_notes),
            resolved_by = COALESCE($4, resolved_by),
      `;

      // Fix syntax for conditional update
      if (status === 'resolved') {
        query += ` resolved_at = CURRENT_TIMESTAMP,`;
      }

      query += ` updated_at = CURRENT_TIMESTAMP
        WHERE risk_id = $5
        RETURNING *`;

      const result = await pool.query(query, [status, severity, resolution_notes, resolved_by, id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Risk not found' });
      }

      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (error) {
      console.error('Error updating risk:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
};

module.exports = silentRiskController;
