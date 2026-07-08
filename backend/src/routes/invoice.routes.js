const express = require('express');
const router = express.Router();

const invoiceController = require('../controllers/invoice.controller');
const validate = require('../middlewares/validate');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const {
  createInvoiceSchema,
  updatePaymentSchema,
  idParamSchema,
} = require('../validators/invoice.validator');

router.use(protect); // all invoice routes require login

router.post(
  '/',
  restrictTo('ADMIN', 'RECEPTIONIST'),
  validate(createInvoiceSchema),
  invoiceController.createInvoice
);

router.get('/', restrictTo('ADMIN', 'RECEPTIONIST', 'PATIENT'), invoiceController.getAllInvoices);

router.get(
  '/:id',
  restrictTo('ADMIN', 'RECEPTIONIST', 'PATIENT'),
  validate(idParamSchema),
  invoiceController.getInvoiceById
);

router.patch(
  '/:id/payment',
  restrictTo('ADMIN', 'RECEPTIONIST'),
  validate(updatePaymentSchema),
  invoiceController.updatePaymentStatus
);

router.delete(
  '/:id',
  restrictTo('ADMIN'),
  validate(idParamSchema),
  invoiceController.deleteInvoice
);

module.exports = router;
