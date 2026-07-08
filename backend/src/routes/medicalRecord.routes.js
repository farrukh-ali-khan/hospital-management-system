const express = require('express');
const router = express.Router();

const recordController = require('../controllers/medicalRecord.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const {
  createRecordSchema,
  updateRecordSchema,
  idParamSchema,
} = require('../validators/medicalRecord.validator');

router.use(protect);

router.post(
  '/',
  restrictTo('DOCTOR', 'ADMIN'),
  validate(createRecordSchema),
  recordController.createRecord
);

router.get('/', restrictTo('ADMIN', 'DOCTOR', 'PATIENT'), recordController.getAllRecords);

router.get(
  '/:id',
  restrictTo('ADMIN', 'DOCTOR', 'PATIENT'),
  validate(idParamSchema),
  recordController.getRecordById
);

router.patch(
  '/:id',
  restrictTo('DOCTOR', 'ADMIN'),
  validate(updateRecordSchema),
  recordController.updateRecord
);

module.exports = router;
