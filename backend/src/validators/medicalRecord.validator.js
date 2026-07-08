const { z } = require('zod');

const createRecordSchema = z.object({
  body: z.object({
    patientId: z.string().uuid('Invalid patient id'),
    doctorId: z.string().uuid('Invalid doctor id').optional(),
    appointmentId: z.string().uuid('Invalid appointment id').optional(),
    diagnosis: z.string().min(2).max(1000),
    prescription: z.string().max(2000).optional(),
    notes: z.string().max(2000).optional(),
  }),
});

const updateRecordSchema = z.object({
  body: z.object({
    diagnosis: z.string().min(2).max(1000).optional(),
    prescription: z.string().max(2000).optional(),
    notes: z.string().max(2000).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid record id'),
  }),
});

const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid record id'),
  }),
});

module.exports = { createRecordSchema, updateRecordSchema, idParamSchema };
