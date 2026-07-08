const express = require('express');
const router = express.Router();

const notificationController = require('../controllers/notification.controller');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth.middleware');
const { idParamSchema } = require('../validators/notification.validator');

router.use(protect);

router.get('/', notificationController.getMyNotifications);
router.patch('/:id/read', validate(idParamSchema), notificationController.markAsRead);

module.exports = router;
