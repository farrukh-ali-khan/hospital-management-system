const { z } = require('zod');

const invoiceItemSchema = z.object({
  description: z.string().min(1).max(200),
  amount: z.number().positive(),
});

const createInvoiceSchema = z.object({
  body: z.object({
    patientId: z.string().uuid('Invalid patient id'),
    appointmentId: z.string().uuid('Invalid appointment id').optional(),
    items: z.array(invoiceItemSchema).min(1, 'At least one billing item is required'),
  }),
});

const updatePaymentSchema = z.object({
  body: z.object({
    paymentStatus: z.enum(['UNPAID', 'PAID', 'PARTIAL', 'REFUNDED']),
    paymentMethod: z.string().max(50).optional(),
    paidAmount: z.number().min(0).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid invoice id'),
  }),
});

const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid invoice id'),
  }),
});

module.exports = { createInvoiceSchema, updatePaymentSchema, idParamSchema };
