const { z } = require('zod');

const createPatientSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
    dob: z.string().datetime().optional(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
    bloodGroup: z.string().max(5).optional(),
    address: z.string().max(255).optional(),
    emergencyContact: z.string().max(50).optional(),
    medicalHistory: z.string().max(2000).optional(),
  }),
});

const updatePatientSchema = z.object({
  body: z.object({
    dob: z.string().datetime().optional(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
    bloodGroup: z.string().max(5).optional(),
    address: z.string().max(255).optional(),
    emergencyContact: z.string().max(50).optional(),
    medicalHistory: z.string().max(2000).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid patient id'),
  }),
});

const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid patient id'),
  }),
});

module.exports = { createPatientSchema, updatePatientSchema, idParamSchema };
