const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const includeRelations = {
  patient: { include: { user: { select: { id: true, name: true, email: true } } } },
  appointment: true,
};

const createInvoice = async ({ patientId, appointmentId, items }) => {
  const patient = await prisma.patient.findUnique({ where: { id: patientId } });
  if (!patient) throw new AppError('Patient not found.', 404, 'PATIENT_NOT_FOUND');

  if (appointmentId) {
    const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) throw new AppError('Appointment not found.', 404, 'APPOINTMENT_NOT_FOUND');

    const existingInvoice = await prisma.invoice.findUnique({ where: { appointmentId } });
    if (existingInvoice) {
      throw new AppError(
        'An invoice already exists for this appointment.',
        409,
        'INVOICE_ALREADY_EXISTS'
      );
    }
  }

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

  const invoice = await prisma.invoice.create({
    data: {
      patientId,
      appointmentId,
      items,
      totalAmount,
      paymentStatus: 'UNPAID',
    },
    include: includeRelations,
  });

  logger.info('Invoice created', { invoiceId: invoice.id, patientId, totalAmount });
  return invoice;
};

const getAllInvoices = async ({ page = 1, limit = 20, patientId, paymentStatus }) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(patientId && { patientId }),
    ...(paymentStatus && { paymentStatus }),
  };

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip,
      take: Number(limit),
      include: includeRelations,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.invoice.count({ where }),
  ]);

  return {
    invoices,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getInvoiceById = async (id) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: includeRelations,
  });

  if (!invoice) {
    throw new AppError('Invoice not found.', 404, 'INVOICE_NOT_FOUND');
  }
  return invoice;
};

const updatePaymentStatus = async (id, paymentStatus, paymentMethod, paidAmount) => {
  const invoice = await getInvoiceById(id);
  const total = Number(invoice.totalAmount);

  let finalPaidAmount;
  if (paymentStatus === 'PAID') {
    finalPaidAmount = total;
  } else if (paymentStatus === 'UNPAID' || paymentStatus === 'REFUNDED') {
    finalPaidAmount = 0;
  } else if (paymentStatus === 'PARTIAL') {
    if (paidAmount === undefined || paidAmount === null) {
      throw new AppError(
        'paidAmount is required when marking an invoice as PARTIAL.',
        400,
        'PAID_AMOUNT_REQUIRED'
      );
    }
    if (paidAmount <= 0 || paidAmount >= total) {
      throw new AppError(
        `paidAmount must be greater than 0 and less than the total (Rs. ${total}) for a PARTIAL payment.`,
        400,
        'INVALID_PAID_AMOUNT'
      );
    }
    finalPaidAmount = paidAmount;
  }

  const updated = await prisma.invoice.update({
    where: { id },
    data: { paymentStatus, paymentMethod, paidAmount: finalPaidAmount },
    include: includeRelations,
  });

  logger.info('Invoice payment status updated', {
    invoiceId: id,
    paymentStatus,
    paidAmount: finalPaidAmount,
  });
  return updated;
};

const getPatientIdByUserId = async (userId) => {
  const patient = await prisma.patient.findUnique({ where: { userId } });
  return patient?.id || null;
};

const deleteInvoice = async (id) => {
  const invoice = await getInvoiceById(id);

  if (invoice.paymentStatus === 'PAID') {
    throw new AppError(
      'Cannot delete a paid invoice. Mark it as REFUNDED instead to preserve the financial record.',
      409,
      'INVOICE_ALREADY_PAID'
    );
  }

  await prisma.invoice.delete({ where: { id } });
  logger.info('Invoice deleted', { invoiceId: id });
};

module.exports = {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updatePaymentStatus,
  deleteInvoice,
  getPatientIdByUserId,
};
