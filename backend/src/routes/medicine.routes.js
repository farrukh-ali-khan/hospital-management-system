const express = require('express');
const router = express.Router();

const medicineController = require('../controllers/medicine.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const {
  createMedicineSchema,
  updateMedicineSchema,
  dispenseSchema,
  idParamSchema,
} = require('../validators/medicine.validator');

router.use(protect);

router.post(
  '/',
  restrictTo('ADMIN'),
  validate(createMedicineSchema),
  medicineController.createMedicine
);

router.get('/', restrictTo('ADMIN', 'DOCTOR', 'RECEPTIONIST'), medicineController.getAllMedicines);

router.get(
  '/:id',
  restrictTo('ADMIN', 'DOCTOR', 'RECEPTIONIST'),
  validate(idParamSchema),
  medicineController.getMedicineById
);

router.patch(
  '/:id',
  restrictTo('ADMIN'),
  validate(updateMedicineSchema),
  medicineController.updateMedicine
);

router.patch(
  '/:id/dispense',
  restrictTo('ADMIN', 'RECEPTIONIST'),
  validate(dispenseSchema),
  medicineController.dispenseMedicine
);

router.delete(
  '/:id',
  restrictTo('ADMIN'),
  validate(idParamSchema),
  medicineController.deleteMedicine
);

module.exports = router;
