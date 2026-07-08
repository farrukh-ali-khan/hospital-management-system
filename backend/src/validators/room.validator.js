const { z } = require('zod');

const createRoomSchema = z.object({
  body: z.object({
    roomNo: z.string().min(1).max(20),
    type: z.string().min(2).max(50),
  }),
});

const updateRoomSchema = z.object({
  body: z.object({
    roomNo: z.string().min(1).max(20).optional(),
    type: z.string().min(2).max(50).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid room id'),
  }),
});

const admitPatientSchema = z.object({
  body: z.object({
    patientId: z.string().uuid('Invalid patient id'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid room id'),
  }),
});

const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid room id'),
  }),
});

module.exports = { createRoomSchema, updateRoomSchema, admitPatientSchema, idParamSchema };
