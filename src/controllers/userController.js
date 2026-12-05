const pool = require('../config/db');

// GET /api/users/me — Get logged-in user's profile
const getMyProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            `SELECT user_id, company_id, full_name, email, phone, role,
                    contact_verified, date_of_birth, eligible, unpaid_balance, created_at
             FROM users
             WHERE user_id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.status(200).json({
            message: 'Profile retrieved successfully.',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Get profile error:', error.message);
        return res.status(500).json({ message: 'Server error while retrieving profile.' });
    }
};

// PATCH /api/users/me — Update logged-in user's profile
const updateMyProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { full_name, phone, date_of_birth } = req.body || {};

        if (!full_name && !phone && !date_of_birth) {
            return res.status(400).json({
                message: 'Provide at least one field to update (full_name, phone, or date_of_birth).'
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET full_name = COALESCE($1, full_name),
                 phone = COALESCE($2, phone),
                 date_of_birth = COALESCE($3, date_of_birth)
             WHERE user_id = $4
             RETURNING user_id, company_id, full_name, email, phone, role,
                       contact_verified, date_of_birth, eligible, unpaid_balance, created_at`,
            [full_name || null, phone || null, date_of_birth || null, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.status(200).json({
            message: 'Profile updated successfully.',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Update profile error:', error.message);
        return res.status(500).json({ message: 'Server error while updating profile.' });
    }
};

// GET /api/users/me/stats — Get logged-in user's rental statistics
const getMyStats = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            `SELECT
                COUNT(*)::int AS total_rentals,
                COALESCE(SUM(distance_km), 0)::numeric(8,2) AS total_distance_km,
                COALESCE(SUM(total_cost), 0)::numeric(8,2) AS total_spent
             FROM rentals
             WHERE user_id = $1`,
            [userId]
        );

        return res.status(200).json({
            message: 'User statistics retrieved successfully.',
            stats: result.rows[0]
        });
    } catch (error) {
        console.error('Get user stats error:', error.message);
        return res.status(500).json({ message: 'Server error while retrieving user statistics.' });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    getMyStats
};