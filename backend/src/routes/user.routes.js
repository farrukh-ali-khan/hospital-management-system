const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const { createStaffSchema, idParamSchema } = require('../validators/user.validator');

router.use(protect, restrictTo('ADMIN'));

router.post('/', validate(createStaffSchema), userController.createStaffUser);
router.get('/', userController.getAllUsers);
router.patch('/:id/deactivate', validate(idParamSchema), userController.deactivateUser);

module.exports = router;
