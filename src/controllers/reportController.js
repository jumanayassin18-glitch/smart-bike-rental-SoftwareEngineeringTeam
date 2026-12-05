const pool = require('../config/db');

// POST /api/reports — Submit a new bike damage report
const createDamageReport = async (req, res) => {
    try {
        const userId = Number(req.user.user_id);
        const { bike_id, description, latitude = null, longitude = null } = req.body || {};

        const bikeId = Number(bike_id);
        if (!Number.isSafeInteger(bikeId) || bikeId <= 0) {
            return res.status(400).json({ message: 'Valid bike_id is required.' });
        }

        if (!description || typeof description !== 'string' || !description.trim()) {
            return res.status(400).json({ message: 'Damage description is required.' });
        }

        if (latitude !== null && (Number.isNaN(Number(latitude)) || Number(latitude) < -90 || Number(latitude) > 90)) {
            return res.status(400).json({ message: 'latitude must be between -90 and 90.' });
        }

        if (longitude !== null && (Number.isNaN(Number(longitude)) || Number(longitude) < -180 || Number(longitude) > 180)) {
            return res.status(400).json({ message: 'longitude must be between -180 and 180.' });
        }

        // Verify the bike exists
        const bikeCheck = await pool.query(
            'SELECT bike_id FROM bikes WHERE bike_id = $1',
            [bikeId]
        );

        if (bikeCheck.rows.length === 0) {
            return res.status(404).json({ message: 'Bike not found.' });
        }

        // Generate a unique reference number (max 20 chars)
        const referenceNo = `DR-${Date.now().toString().slice(-10)}${Math.floor(100 + Math.random() * 900)}`;

        const result = await pool.query(
            `INSERT INTO damage_reports
             (user_id, bike_id, reference_no, description, latitude, longitude)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [userId, bikeId, referenceNo, description.trim(), latitude, longitude]
        );

        return res.status(201).json({
            message: 'Damage report submitted successfully.',
            report: result.rows[0]
        });
    } catch (error) {
        console.error('Create damage report error:', error.message);
        return res.status(500).json({ message: 'Server error while submitting damage report.' });
    }
};

// GET /api/reports/my — Get logged-in user's submitted damage reports
const getMyDamageReports = async (req, res) => {
    try {
        const userId = Number(req.user.user_id);

        const result = await pool.query(
            `SELECT dr.*, b.plate_id
             FROM damage_reports dr
             JOIN bikes b ON dr.bike_id = b.bike_id
             WHERE dr.user_id = $1
             ORDER BY dr.reported_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: 'Your damage reports retrieved successfully.',
            reports: result.rows
        });
    } catch (error) {
        console.error('Get user damage reports error:', error.message);
        return res.status(500).json({ message: 'Server error while retrieving your damage reports.' });
    }
};

// GET /api/reports — Get all damage reports (admins only)
const getAllDamageReports = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT dr.*, u.full_name AS reporter_name, u.email AS reporter_email,
                    b.plate_id, b.status AS bike_status
             FROM damage_reports dr
             JOIN users u ON dr.user_id = u.user_id
             JOIN bikes b ON dr.bike_id = b.bike_id
             ORDER BY dr.reported_at DESC`
        );

        return res.status(200).json({
            message: 'All damage reports retrieved successfully.',
            reports: result.rows
        });
    } catch (error) {
        console.error('Get all damage reports error:', error.message);
        return res.status(500).json({ message: 'Server error while retrieving damage reports.' });
    }
};

module.exports = {
    createDamageReport,
    getMyDamageReports,
    getAllDamageReports
};