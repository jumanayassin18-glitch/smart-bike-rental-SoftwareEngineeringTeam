
const pool = require('../config/db');

// Get all bikes
const getAllBikes = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM bikes ORDER BY bike_id'
        );

        res.status(200).json({
            message: 'Bikes retrieved successfully.',
            bikes: result.rows
        });

    } catch (error) {
        console.error('Error retrieving bikes:', error.message);

        res.status(500).json({
            message: 'Server error while retrieving bikes.'
        });
    }
};

const getBikeById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM bikes WHERE bike_id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Bike not found.'
            });
        }

        res.status(200).json({
            message: 'Bike retrieved successfully.',
            bike: result.rows[0]
        });

    } catch (error) {
        console.error('Error retrieving bike:', error.message);

        res.status(500).json({
            message: 'Server error while retrieving bike.'
        });
    }
};

const createBike = async (req, res) => {
    try {
        const {
            company_id,
            station_id,
            plate_id,
            status,
            battery_level
        } = req.body;

        if (
            !company_id ||
            !plate_id ||
            !status ||
            battery_level === undefined
        ) {
            return res.status(400).json({
                message: 'Please provide company_id, plate_id, status, and battery_level.'
            });
        }

        if (
            !Number.isInteger(Number(battery_level)) ||
            Number(battery_level) < 0 ||
            Number(battery_level) > 100
        ) {
            return res.status(400).json({
                message: 'Battery level must be between 0 and 100.'
            });
        }

        const result = await pool.query(
            `INSERT INTO bikes
            (company_id, station_id, plate_id, status, battery_level)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                company_id,
                station_id || null,
                plate_id,
                status,
                Number(battery_level)
            ]
        );

        res.status(201).json({
            message: 'Bike created successfully.',
            bike: result.rows[0]
        });

    } catch (error) {
        console.error('Error creating bike:', error.message);

        res.status(500).json({
            message: 'Server error while creating bike.'
        });
    }
};

const updateBikeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ['available', 'maintenance'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Status must be available or maintenance.'
            });
        }

        const result = await pool.query(
            `UPDATE bikes
             SET status = $1
             WHERE bike_id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Bike not found.'
            });
        }

        return res.status(200).json({
            message: 'Bike status updated successfully.',
            bike: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating bike status:', error.message);

        return res.status(500).json({
            message: 'Server error while updating bike status.'
        });
    }
};

module.exports = {
    getAllBikes,
    getBikeById,
    createBike,
    updateBikeStatus
};


