
const { generateBikeQR } = require('../services/qrService');

// Generate a QR code for a bike (admin only)
const createBikeQR = async (req, res) => {
    try {
        const bikeId = Number(req.params.id);

        if (!Number.isSafeInteger(bikeId) || bikeId <= 0) {
            return res.status(400).json({
                message: 'Please provide a valid bike ID.'
            });
        }

        const result = await generateBikeQR(bikeId);   
return res.status(201).json({
    message: 'Bike QR code generated successfully.',
    qr_id: result.qr_id,
    bike_id: result.bike_id,
    qr_image: result.qrImage,
    qr_payload: result.qrPayload
});


    } catch (error) {
        console.error('Error generating bike QR:', error.message);

        if (error.code === '23503') {
            return res.status(404).json({
                message: 'Bike not found.'
            });
        }

        return res.status(500).json({
            message: 'Server error while generating bike QR code.'
        });
    }
};

module.exports = { createBikeQR };
