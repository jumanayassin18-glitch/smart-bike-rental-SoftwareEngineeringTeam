


const express = require('express');
const router = express.Router();

const {
    getAllBikes,
    getBikeById,
    createBike,
    updateBikeStatus,
    getBikeLockStatus,
    reportBikeLocation,
    getBikeLocation
} = require('../controllers/bikeController');
const { createBikeQR } = require('../controllers/qrController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeAdmin = require('../middleware/adminMiddleware');
const deviceAuth = require('../middleware/deviceAuth');
const { unlockBike } = require('../controllers/rentalController');

// Get all bikes
router.get('/', getAllBikes);

// Temporary test route
router.get('/test', (req, res) => {
    res.json({
        message: 'Bike ID route is working!'
    });
});
console.log('authenticateToken:', typeof authenticateToken);
console.log('authorizeAdmin:', typeof authorizeAdmin);
console.log('createBike:', typeof createBike);
// Add a new bike (admins only)
router.post('/', authenticateToken, authorizeAdmin, createBike);
// Generate a bike QR code (admins only)
router.post('/:id/qr', authenticateToken, authorizeAdmin, createBikeQR);

// Unlock a bike and start a rental (riders only)
router.post('/:id/unlock', authenticateToken, (req, res, next) => {
    if (req.user.role !== 'rider') {
        return res.status(403).json({
            message: 'Only riders can unlock bicycles.'
        });
    }

    next();
}, unlockBike);
// Update a bike's status (admins only)
router.patch('/:id/status', authenticateToken, authorizeAdmin, updateBikeStatus);
// Smart lock status (bike device only)
router.get('/:id/lock-status', deviceAuth, getBikeLockStatus);

// Bike sends GPS coordinates (bike device only)
router.post('/:id/location', deviceAuth, reportBikeLocation);

// App reads bike GPS coordinates (authenticated users)
router.get('/:id/location', authenticateToken, getBikeLocation);
// Get a bike by ID
router.get('/:id', getBikeById);

module.exports = router;
