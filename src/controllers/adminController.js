const pool = require('../config/db');

// GET /api/admin/stats — Get overall system statistics (admins only)
const getSystemStats = async (req, res) => {
    try {
        const [usersRes, bikesRes, stationsRes, rentalsRes, reportsRes] = await Promise.all([
            pool.query(
                `SELECT
                    COUNT(*)::int AS total_users,
                    COUNT(*) FILTER (WHERE role = 'rider')::int AS total_riders,
                    COUNT(*) FILTER (WHERE role = 'admin')::int AS total_admins
                 FROM users`
            ),
            pool.query(
                `SELECT
                    COUNT(*)::int AS total_bikes,
                    COUNT(*) FILTER (WHERE status = 'available')::int AS available_bikes,
                    COUNT(*) FILTER (WHERE status = 'rented')::int AS rented_bikes
                 FROM bikes`
            ),
            pool.query(
                `SELECT COUNT(*)::int AS total_stations FROM stations`
            ),
            pool.query(
                `SELECT
                    COUNT(*)::int AS total_rentals,
                    COUNT(*) FILTER (WHERE status = 'active')::int AS active_rentals,
                    COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_rentals,
                    COALESCE(SUM(total_cost), 0)::numeric(10,2) AS total_revenue,
                    COALESCE(SUM(distance_km), 0)::numeric(10,2) AS total_distance_km
                 FROM rentals`
            ),
            pool.query(
                `SELECT COUNT(*)::int AS total_damage_reports FROM damage_reports`
            )
        ]);

        return res.status(200).json({
            message: 'System statistics retrieved successfully.',
            stats: {
                users: usersRes.rows[0],
                bikes: bikesRes.rows[0],
                stations: stationsRes.rows[0],
                rentals: rentalsRes.rows[0],
                damage_reports: reportsRes.rows[0]
            }
        });
    } catch (error) {
        console.error('Get admin stats error:', error.message);
        return res.status(500).json({
            message: 'Server error while retrieving system statistics.'
        });
    }
};

module.exports = { getSystemStats };
