const express = require('express');
const router = express.Router();

const {
    createDamageReport,
    getMyDamageReports,
    getAllDamageReports
} = require('../controllers/reportController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeAdmin = require('../middleware/adminMiddleware');

// Submit a new bike damage report
router.post('/', authenticateToken, createDamageReport);

// Get logged-in user's submitted damage reports
router.get('/my', authenticateToken, getMyDamageReports);

// Get all damage reports (admins only)
router.get('/', authenticateToken, authorizeAdmin, getAllDamageReports);

module.exports = router;