
const pool = require('../config/db');
const { validateBikeQR } = require('./qrService');

const unlockAndStartTrip = async (bikeId, userId, qrPayload) => {
    const client = await pool.connect();

    const fail = (status, message) => {
        const error = new Error(message);
        error.status = status;
        throw error;
    };

    try {
        await client.query('BEGIN');

        // Find and lock the bike record
        const bikeResult = await client.query(
            'SELECT * FROM bikes WHERE bike_id = $1 FOR UPDATE',
            [bikeId]
        );

        if (bikeResult.rows.length === 0) {
            fail(404, 'Bike not found.');
        }

        const bike = bikeResult.rows[0];

        // Check the QR credential
        const validQR = await validateBikeQR(
            bikeId, qrPayload, client
        );

        if (!validQR) {
            fail(400, 'Invalid or expired QR code.');
        }

        // Check bike availability
        if (bike.status !== 'available' || !bike.is_locked) {
            fail(409, 'Bike is not available for rental.');
        }

        if (bike.station_id === null) {
            fail(409, 'Bike is not assigned to a station.');
        }

        // Check for an active rental by this rider or bike
        const activeRental = await client.query(
            `SELECT rental_id
             FROM rentals
             WHERE (user_id = $1 OR bike_id = $2)
               AND status = 'active'
             LIMIT 1`,
            [userId, bikeId]
        );

        if (activeRental.rows.length > 0) {
            fail(409, 'An active rental already exists.');
        }

        // Get the latest active pricing rule
        const ruleResult = await client.query(
            `SELECT rule_id
             FROM pricing_rules
             WHERE active = TRUE
               AND effective_from <= NOW()
             ORDER BY effective_from DESC, rule_id DESC
             LIMIT 1`
        );

        if (ruleResult.rows.length === 0) {
            fail(409, 'No active pricing rule found.');
        }

        // Mark bike as rented and unlocked
        await client.query(
            `UPDATE bikes
             SET status = 'rented',
                 is_locked = FALSE,
                 station_id = NULL
             WHERE bike_id = $1`,
            [bikeId]
        );

        // Create rental record
        const rentalResult = await client.query(
            `INSERT INTO rentals
             (user_id, bike_id, rule_id, start_station_id,
              start_time, distance_km, total_cost,
              status, locked_at_end)
             VALUES ($1, $2, $3, $4,
                     NOW(), 0, 0, 'active', FALSE)
             RETURNING *`,
            [
                userId,
                bikeId,
                ruleResult.rows[0].rule_id,
                bike.station_id
            ]
        );

        await client.query('COMMIT');

        return {
            rental: rentalResult.rows[0],
            lock: { command: 'UNLOCK' }
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

module.exports = { unlockAndStartTrip };
