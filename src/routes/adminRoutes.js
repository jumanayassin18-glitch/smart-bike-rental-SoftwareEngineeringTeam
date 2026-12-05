const express = require('express');
const router = express.Router();

const { getSystemStats } = require('../controllers/adminController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeAdmin = require('../middleware/adminMiddleware');

// Get overall system statistics (admins only)
router.get('/stats', authenticateToken, authorizeAdmin, getSystemStats);

module.exports = router;
