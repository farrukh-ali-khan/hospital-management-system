const { z } = require('zod');

const createAppointmentSchema = z.object({
  body: z.object({
    patientId: z.string().uuid('Invalid patient id').optional(),
    doctorId: z.string().uuid('Invalid doctor id'),
    date: z.string().datetime('Date must be a valid ISO datetime'),
    reason: z.string().max(500).optional(),
    paymentPreference: z.enum(['PAY_NOW', 'PAY_LATER']).default('PAY_LATER'),
  }),
});

const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
  }),
  params: z.object({
    id: z.string().uuid('Invalid appointment id'),
  }),
});

const rescheduleSchema = z.object({
  body: z.object({
    date: z.string().datetime('Date must be a valid ISO datetime'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid appointment id'),
  }),
});

const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid appointment id'),
  }),
});

module.exports = {
  createAppointmentSchema,
  updateStatusSchema,
  rescheduleSchema,
  idParamSchema,
};
