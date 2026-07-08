const { z } = require('zod');

const availabilitySlotSchema = z.object({
  day: z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']),
  start: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'start must be HH:MM'),
  end: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'end must be HH:MM'),
});

const createDoctorSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
    specialization: z.string().min(2).max(100),
    qualification: z.string().max(150).optional(),
    experienceYears: z.number().int().min(0).max(70).optional(),
    consultationFee: z.number().min(0).optional(),
    departmentId: z.string().uuid().optional(),
    availability: z.array(availabilitySlotSchema).optional(),
  }),
});

const updateDoctorSchema = z.object({
  body: z.object({
    specialization: z.string().min(2).max(100).optional(),
    qualification: z.string().max(150).optional(),
    experienceYears: z.number().int().min(0).max(70).optional(),
    consultationFee: z.number().min(0).optional(),
    departmentId: z.string().uuid().optional(),
    availability: z.array(availabilitySlotSchema).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid doctor id'),
  }),
});

const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid doctor id'),
  }),
});

module.exports = { createDoctorSchema, updateDoctorSchema, idParamSchema };
