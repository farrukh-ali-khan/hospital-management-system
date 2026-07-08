const catchAsync = require('../utils/catchAsync');
const invoiceService = require('../services/invoice.service');
const AppError = require('../utils/AppError');

const createInvoice = catchAsync(async (req, res) => {
  const invoice = await invoiceService.createInvoice(req.body);
  res.status(201).json({ success: true, data: invoice });
});

const getAllInvoices = catchAsync(async (req, res) => {
  const { page, limit, paymentStatus } = req.query;
  let { patientId } = req.query;

  if (req.user.role === 'PATIENT') {
    patientId = await invoiceService.getPatientIdByUserId(req.user.id);
    if (!patientId) {
      return res.status(200).json({
        success: true,
        invoices: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 0 },
      });
    }
  }

  const result = await invoiceService.getAllInvoices({ page, limit, patientId, paymentStatus });
  res.status(200).json({ success: true, ...result });
});

const getInvoiceById = catchAsync(async (req, res) => {
  const invoice = await invoiceService.getInvoiceById(req.params.id);

  if (req.user.role === 'PATIENT') {
    const ownPatientId = await invoiceService.getPatientIdByUserId(req.user.id);
    if (invoice.patientId !== ownPatientId) {
      throw new AppError('You do not have permission to view this invoice.', 403, 'FORBIDDEN');
    }
  }

  res.status(200).json({ success: true, data: invoice });
});

const updatePaymentStatus = catchAsync(async (req, res) => {
  const invoice = await invoiceService.updatePaymentStatus(
    req.params.id,
    req.body.paymentStatus,
    req.body.paymentMethod,
    req.body.paidAmount
  );
  res.status(200).json({ success: true, data: invoice });
});

const deleteInvoice = catchAsync(async (req, res) => {
  await invoiceService.deleteInvoice(req.params.id);
  res.status(200).json({ success: true, message: 'Invoice deleted.' });
});

module.exports = {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updatePaymentStatus,
  deleteInvoice,
};
