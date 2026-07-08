const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboard.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

router.use(protect);

router.get('/stats', restrictTo('ADMIN', 'RECEPTIONIST'), dashboardController.getStats);

module.exports = router;
