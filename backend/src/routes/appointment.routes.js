const express = require('express');
const router = express.Router();

const appointmentController = require('../controllers/appointment.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const {
  createAppointmentSchema,
  updateStatusSchema,
  rescheduleSchema,
  idParamSchema,
} = require('../validators/appointment.validator');

router.use(protect); // all appointment routes require login

router.post(
  '/',
  restrictTo('ADMIN', 'RECEPTIONIST', 'PATIENT'),
  validate(createAppointmentSchema),
  appointmentController.createAppointment
);

router.get(
  '/queue',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'PATIENT'),
  appointmentController.getQueueStatus
);

router.get(
  '/',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'PATIENT'),
  appointmentController.getAllAppointments
);

router.get(
  '/:id',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'PATIENT'),
  validate(idParamSchema),
  appointmentController.getAppointmentById
);

router.patch(
  '/:id/status',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  validate(updateStatusSchema),
  appointmentController.updateStatus
);

router.patch(
  '/:id/reschedule',
  restrictTo('ADMIN', 'RECEPTIONIST', 'PATIENT'),
  validate(rescheduleSchema),
  appointmentController.reschedule
);

router.delete(
  '/:id',
  restrictTo('ADMIN', 'RECEPTIONIST', 'PATIENT'),
  validate(idParamSchema),
  appointmentController.deleteAppointment
);

module.exports = router;
