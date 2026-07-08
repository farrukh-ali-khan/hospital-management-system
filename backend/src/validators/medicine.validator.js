const { z } = require('zod');

const createMedicineSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150),
    stockQty: z.number().int().min(0),
    price: z.number().positive(),
    expiryDate: z.string().datetime().optional(),
  }),
});

const updateMedicineSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150).optional(),
    stockQty: z.number().int().min(0).optional(),
    price: z.number().positive().optional(),
    expiryDate: z.string().datetime().optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid medicine id'),
  }),
});

const dispenseSchema = z.object({
  body: z.object({
    quantity: z.number().int().positive(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid medicine id'),
  }),
});

const idParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid medicine id'),
  }),
});

module.exports = { createMedicineSchema, updateMedicineSchema, dispenseSchema, idParamSchema };
