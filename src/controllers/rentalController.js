
const { unlockAndStartTrip } = require('../services/rentalService');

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

module.exports = { unlockBike };
