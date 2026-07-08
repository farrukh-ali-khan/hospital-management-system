const express = require('express');
const router = express.Router();

const doctorController = require('../controllers/doctor.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const {
  createDoctorSchema,
  updateDoctorSchema,
  idParamSchema,
} = require('../validators/doctor.validator');

router.use(protect);

router.post('/', restrictTo('ADMIN'), validate(createDoctorSchema), doctorController.createDoctor);

router.get(
  '/',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'PATIENT'),
  doctorController.getAllDoctors
);

router.get(
  '/:id',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR', 'PATIENT'),
  validate(idParamSchema),
  doctorController.getDoctorById
);

router.patch(
  '/:id',
  restrictTo('ADMIN'),
  validate(updateDoctorSchema),
  doctorController.updateDoctor
);

router.delete('/:id', restrictTo('ADMIN'), validate(idParamSchema), doctorController.deleteDoctor);

module.exports = router;
