
const crypto = require('crypto');
const QRCode = require('qrcode');
const pool = require('../config/db');

const generateBikeQR = async (bikeId) => {
    // Create a random secret for this bike
    const token = crypto.randomBytes(32).toString('hex');

    // Store only the hash in PostgreSQL
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    // Register or replace the bike's QR credential
    const result = await pool.query(
        `INSERT INTO qr_codes (bike_id, qr_token_hash, is_active)
         VALUES ($1, $2, TRUE)
         ON CONFLICT (bike_id)
         DO UPDATE SET
             qr_token_hash = EXCLUDED.qr_token_hash,
             is_active = TRUE
         RETURNING qr_id, bike_id`,
        [bikeId, tokenHash]
    );

    // Create the QR image from the credential
    const qrPayload = JSON.stringify({
        bike_id: Number(bikeId),
        token
    });

    const qrImage = await QRCode.toDataURL(qrPayload);

return {
    ...result.rows[0],
    qrImage,
    qrPayload
};
};

const validateBikeQR = async (bikeId, qrPayload, db = pool) => {
    try {
        const payload = typeof qrPayload === 'string'
            ? JSON.parse(qrPayload)
            : qrPayload;

        if (
            !payload ||
            payload.bike_id !== Number(bikeId) ||
            typeof payload.token !== 'string' ||
            !/^[a-f0-9]{64}$/.test(payload.token)
        ) {
            return false;
        }

        const tokenHash = crypto
            .createHash('sha256')
            .update(payload.token)
            .digest('hex');

        const result = await db.query(
            `SELECT qr_id
             FROM qr_codes
             WHERE bike_id = $1
               AND qr_token_hash = $2
               AND is_active = TRUE`,
            [bikeId, tokenHash]
        );

        return result.rows.length > 0;

    } catch (error) {
        console.error('QR validation failed:', error.message);
        return false;
    }
};

module.exports = { generateBikeQR, validateBikeQR };
