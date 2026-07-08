const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const createMedicine = async ({ name, stockQty, price, expiryDate }) => {
  const medicine = await prisma.medicine.create({
    data: { name, stockQty, price, expiryDate: expiryDate ? new Date(expiryDate) : undefined },
  });

  logger.info('Medicine added to inventory', { medicineId: medicine.id, name });
  return medicine;
};

const getAllMedicines = async ({ page = 1, limit = 20, search = '', lowStock }) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(search && { name: { contains: search, mode: 'insensitive' } }),
    ...(lowStock === 'true' && { stockQty: { lte: 10 } }),
  };

  const [medicines, total] = await Promise.all([
    prisma.medicine.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { name: 'asc' },
    }),
    prisma.medicine.count({ where }),
  ]);

  return {
    medicines,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getMedicineById = async (id) => {
  const medicine = await prisma.medicine.findUnique({ where: { id } });
  if (!medicine) {
    throw new AppError('Medicine not found.', 404, 'MEDICINE_NOT_FOUND');
  }
  return medicine;
};

const updateMedicine = async (id, data) => {
  await getMedicineById(id);

  const updated = await prisma.medicine.update({
    where: { id },
    data: { ...data, expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined },
  });

  logger.info('Medicine updated', { medicineId: id });
  return updated;
};

const dispenseMedicine = async (id, quantity) => {
  const medicine = await getMedicineById(id);

  if (medicine.stockQty < quantity) {
    throw new AppError(
      `Insufficient stock. Available: ${medicine.stockQty}, requested: ${quantity}.`,
      400,
      'INSUFFICIENT_STOCK'
    );
  }

  const updated = await prisma.medicine.update({
    where: { id },
    data: { stockQty: { decrement: quantity } },
  });

  logger.info('Medicine dispensed', { medicineId: id, quantity, remainingStock: updated.stockQty });
  return updated;
};

const deleteMedicine = async (id) => {
  await getMedicineById(id);
  await prisma.medicine.delete({ where: { id } });
  logger.info('Medicine deleted', { medicineId: id });
};

module.exports = {
  createMedicine,
  getAllMedicines,
  getMedicineById,
  updateMedicine,
  dispenseMedicine,
  deleteMedicine,
};
