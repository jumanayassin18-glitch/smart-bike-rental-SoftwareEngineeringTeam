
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
                 lock_state = 'UNLOCKED',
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

const endTrip = async (rentalId, userId, endStationId, distanceKm = 0) => {
    const client = await pool.connect();

    const fail = (status, message) => {
        const error = new Error(message);
        error.status = status;
        throw error;
    };

    try {
        await client.query('BEGIN');

        // Find and lock the rental record
        const rentalResult = await client.query(
            `SELECT r.*,
                    GREATEST(1, CEIL(EXTRACT(EPOCH FROM (NOW() - r.start_time)) / 60.0))::int AS duration_minutes
             FROM rentals r
             WHERE r.rental_id = $1
             FOR UPDATE`,
            [rentalId]
        );

        if (rentalResult.rows.length === 0) {
            fail(404, 'Rental not found.');
        }

        const rental = rentalResult.rows[0];

        if (rental.user_id !== userId) {
            fail(403, 'You can only end your own rental.');
        }

        if (rental.status !== 'active') {
            fail(409, 'This rental is already completed.');
        }

        // Verify the drop-off station exists
        const stationResult = await client.query(
            'SELECT station_id FROM stations WHERE station_id = $1',
            [endStationId]
        );

        if (stationResult.rows.length === 0) {
            fail(404, 'End station not found.');
        }

        // Get pricing rule used for this rental
        const ruleResult = await client.query(
            `SELECT unlock_fee, per_minute_rate, other_charges
             FROM pricing_rules
             WHERE rule_id = $1`,
            [rental.rule_id]
        );

        const rule = ruleResult.rows[0];
        const totalCost = Number(
            (
                Number(rule.unlock_fee) +
                rental.duration_minutes * Number(rule.per_minute_rate) +
                Number(rule.other_charges)
            ).toFixed(2)
        );

        // Complete the rental
        const updatedRental = await client.query(
            `UPDATE rentals
             SET end_station_id = $1,
                 end_time = NOW(),
                 distance_km = $2,
                 total_cost = $3,
                 status = 'completed',
                 locked_at_end = TRUE
             WHERE rental_id = $4
             RETURNING *`,
            [endStationId, distanceKm, totalCost, rentalId]
        );

        // Lock bike and return it to the drop-off station
        await client.query(
            `UPDATE bikes
             SET status = 'available',
                 is_locked = TRUE,
                 lock_state = 'LOCKED',
                 station_id = $1,
                 km_since_maintenance = km_since_maintenance + $2
             WHERE bike_id = $3`,
            [endStationId, distanceKm, rental.bike_id]
        );

        await client.query('COMMIT');

        return {
            rental: updatedRental.rows[0],
            lock: { command: 'LOCK' }
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

const getUserRentals = async (userId) => {
    const result = await pool.query(
        `SELECT *
         FROM rentals
         WHERE user_id = $1
         ORDER BY start_time DESC`,
        [userId]
    );
    return result.rows;
};

const getRentalById = async (rentalId, userId, role) => {
    const result = await pool.query(
        'SELECT * FROM rentals WHERE rental_id = $1',
        [rentalId]
    );

    if (result.rows.length === 0) {
        const error = new Error('Rental not found.');
        error.status = 404;
        throw error;
    }

    const rental = result.rows[0];

    if (role !== 'admin' && rental.user_id !== userId) {
        const error = new Error('Access denied.');
        error.status = 403;
        throw error;
    }

    return rental;
};

module.exports = {
    unlockAndStartTrip,
    endTrip,
    getUserRentals,
    getRentalById
};
