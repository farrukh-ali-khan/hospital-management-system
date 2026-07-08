const express = require('express');
const router = express.Router();

const searchController = require('../controllers/search.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');

router.use(protect);

router.get('/', restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR'), searchController.search);

module.exports = router;
