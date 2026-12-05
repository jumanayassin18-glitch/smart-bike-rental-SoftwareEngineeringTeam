const express = require('express');
const router = express.Router();

const {
    endRental,
    getMyRentals,
    getRentalDetails
} = require('../controllers/rentalController');

const authenticateToken = require('../middleware/authMiddleware');

// Get logged-in rider's rental history
router.get('/', authenticateToken, getMyRentals);

// Get logged-in rider's rental history (Milestone 3 route)
router.get('/history', authenticateToken, getMyRentals);

// End an active rental and lock the bike
router.post('/:id/end', authenticateToken, endRental);

// Get a single rental by ID
router.get('/:id', authenticateToken, getRentalDetails);

module.exports = router;