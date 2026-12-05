const {
    unlockAndStartTrip,
    endTrip,
    getUserRentals,
    getRentalById
} = require('../services/rentalService');

// Unlock a bicycle and start a rental
const unlockBike = async (req, res) => {
    try {
        const bikeId = Number(req.params.id);
        const userId = Number(req.user.user_id);
        const { qr_payload } = req.body || {};

        // Check the bicycle ID
        if (!Number.isSafeInteger(bikeId) || bikeId <= 0) {
            return res.status(400).json({
                message: 'Invalid bike ID.'
            });
        }

        // Check the rider identity
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            return res.status(401).json({
                message: 'Invalid user authentication.'
            });
        }

        // Check that QR data was provided
        if (!qr_payload) {
            return res.status(400).json({
                message: 'QR payload is required.'
            });
        }

        const result = await unlockAndStartTrip(
            bikeId,
            userId,
            qr_payload
        );

        return res.status(201).json({
            message: 'Bike unlocked and rental started successfully.',
            rental: result.rental,
            lock: result.lock
        });

    } catch (error) {
        console.error('Bike unlock error:', error.message);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : 'Server error while unlocking bike.'
        });
    }
};

// End an active rental and lock the bicycle
const endRental = async (req, res) => {
    try {
        const rentalId = Number(req.params.id);
        const userId = Number(req.user.user_id);
        const { end_station_id, distance_km = 0 } = req.body || {};

        if (!Number.isSafeInteger(rentalId) || rentalId <= 0) {
            return res.status(400).json({ message: 'Invalid rental ID.' });
        }

        const stationId = Number(end_station_id);
        if (!Number.isSafeInteger(stationId) || stationId <= 0) {
            return res.status(400).json({ message: 'Valid end_station_id is required.' });
        }

        const distance = Number(distance_km);
        if (Number.isNaN(distance) || distance < 0) {
            return res.status(400).json({ message: 'distance_km must be a non-negative number.' });
        }

        const result = await endTrip(rentalId, userId, stationId, distance);

        return res.status(200).json({
            message: 'Rental ended and bike locked successfully.',
            rental: result.rental,
            lock: result.lock
        });
    } catch (error) {
        console.error('End rental error:', error.message);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : 'Server error while ending rental.'
        });
    }
};

// Get logged-in rider's rental history
const getMyRentals = async (req, res) => {
    try {
        const userId = Number(req.user.user_id);
        const rentals = await getUserRentals(userId);

        return res.status(200).json({
            message: 'Rentals retrieved successfully.',
            rentals
        });
    } catch (error) {
        console.error('Get rentals error:', error.message);
        return res.status(500).json({ message: 'Server error while retrieving rentals.' });
    }
};

// Get a single rental by ID
const getRentalDetails = async (req, res) => {
    try {
        const rentalId = Number(req.params.id);
        const userId = Number(req.user.user_id);
        const role = req.user.role;

        if (!Number.isSafeInteger(rentalId) || rentalId <= 0) {
            return res.status(400).json({ message: 'Invalid rental ID.' });
        }

        const rental = await getRentalById(rentalId, userId, role);

        return res.status(200).json({
            message: 'Rental retrieved successfully.',
            rental
        });
    } catch (error) {
        console.error('Get rental details error:', error.message);

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : 'Server error while retrieving rental.'
        });
    }
};

module.exports = {
    unlockBike,
    endRental,
    getMyRentals,
    getRentalDetails
};