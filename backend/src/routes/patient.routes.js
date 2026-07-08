const express = require('express');
const router = express.Router();

const patientController = require('../controllers/patient.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const {
  createPatientSchema,
  updatePatientSchema,
  idParamSchema,
} = require('../validators/patient.validator');

router.use(protect);

router.post(
  '/',
  restrictTo('ADMIN', 'RECEPTIONIST'),
  validate(createPatientSchema),
  patientController.createPatient
);

router.get('/', restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR'), patientController.getAllPatients);

router.get(
  '/:id',
  restrictTo('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  validate(idParamSchema),
  patientController.getPatientById
);

router.patch(
  '/:id',
  restrictTo('ADMIN', 'RECEPTIONIST'),
  validate(updatePatientSchema),
  patientController.updatePatient
);

router.delete(
  '/:id',
  restrictTo('ADMIN'),
  validate(idParamSchema),
  patientController.deletePatient
);

module.exports = router;
