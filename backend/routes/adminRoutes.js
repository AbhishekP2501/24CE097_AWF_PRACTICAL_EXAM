const express = require('express');
const { getStats } = require('../controllers/adminController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/stats', authGuard, authorize('admin'), getStats);

module.exports = router;
