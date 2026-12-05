
const express = require('express');
const router = express.Router();

const {
    getStations,
    addStation
} = require('../controllers/stationController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeAdmin = require('../middleware/adminMiddleware');

// Get all stations (logged-in users)
router.get('/', authenticateToken, getStations);

// Add a new station (admins only)
router.post('/', authenticateToken, authorizeAdmin, addStation);

module.exports = router;

