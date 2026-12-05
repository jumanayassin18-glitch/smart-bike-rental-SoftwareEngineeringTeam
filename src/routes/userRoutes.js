const express = require('express');
const router = express.Router();

const {
    getMyProfile,
    updateMyProfile,
    getMyStats
} = require('../controllers/userController');

const authenticateToken = require('../middleware/authMiddleware');

// Get logged-in user's profile
router.get('/me', authenticateToken, getMyProfile);

// Update logged-in user's profile
router.patch('/me', authenticateToken, updateMyProfile);

// Get logged-in user's rental statistics
router.get('/me/stats', authenticateToken, getMyStats);

module.exports = router;