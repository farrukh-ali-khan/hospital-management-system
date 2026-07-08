const express = require('express');
const router = express.Router();

const roomController = require('../controllers/room.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const {
  createRoomSchema,
  admitPatientSchema,
  idParamSchema,
} = require('../validators/room.validator');

router.use(protect);

router.post('/', restrictTo('ADMIN'), validate(createRoomSchema), roomController.createRoom);

router.get('/', restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR'), roomController.getAllRooms);

router.get(
  '/:id',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  validate(idParamSchema),
  roomController.getRoomById
);

router.patch(
  '/:id/admit',
  restrictTo('ADMIN', 'RECEPTIONIST'),
  validate(admitPatientSchema),
  roomController.admitPatient
);

router.patch(
  '/:id/discharge',
  restrictTo('ADMIN', 'RECEPTIONIST'),
  validate(idParamSchema),
  roomController.dischargePatient
);

module.exports = router;
