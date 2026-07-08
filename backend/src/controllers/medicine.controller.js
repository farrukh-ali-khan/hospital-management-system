const catchAsync = require('../utils/catchAsync');
const medicineService = require('../services/medicine.service');

const createMedicine = catchAsync(async (req, res) => {
  const medicine = await medicineService.createMedicine(req.body);
  res.status(201).json({ success: true, data: medicine });
});

const getAllMedicines = catchAsync(async (req, res) => {
  const { page, limit, search, lowStock } = req.query;
  const result = await medicineService.getAllMedicines({ page, limit, search, lowStock });
  res.status(200).json({ success: true, ...result });
});

const getMedicineById = catchAsync(async (req, res) => {
  const medicine = await medicineService.getMedicineById(req.params.id);
  res.status(200).json({ success: true, data: medicine });
});

const updateMedicine = catchAsync(async (req, res) => {
  const medicine = await medicineService.updateMedicine(req.params.id, req.body);
  res.status(200).json({ success: true, data: medicine });
});

const dispenseMedicine = catchAsync(async (req, res) => {
  const medicine = await medicineService.dispenseMedicine(req.params.id, req.body.quantity);
  res.status(200).json({ success: true, data: medicine });
});

const deleteMedicine = catchAsync(async (req, res) => {
  await medicineService.deleteMedicine(req.params.id);
  res.status(200).json({ success: true, message: 'Medicine deleted successfully.' });
});

module.exports = {
  createMedicine,
  getAllMedicines,
  getMedicineById,
  updateMedicine,
  dispenseMedicine,
  deleteMedicine,
};
