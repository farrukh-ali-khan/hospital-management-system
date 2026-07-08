const catchAsync = require('../utils/catchAsync');
const doctorService = require('../services/doctor.service');

const createDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.createDoctor(req.body);
  res.status(201).json({ success: true, data: doctor });
});

const getAllDoctors = catchAsync(async (req, res) => {
  const { page, limit, search, specialization } = req.query;
  const result = await doctorService.getAllDoctors({ page, limit, search, specialization });
  res.status(200).json({ success: true, ...result });
});

const getDoctorById = catchAsync(async (req, res) => {
  const doctor = await doctorService.getDoctorById(req.params.id);
  res.status(200).json({ success: true, data: doctor });
});

const updateDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.updateDoctor(req.params.id, req.body);
  res.status(200).json({ success: true, data: doctor });
});

const deleteDoctor = catchAsync(async (req, res) => {
  await doctorService.deleteDoctor(req.params.id);
  res.status(200).json({ success: true, message: 'Doctor deleted successfully.' });
});

module.exports = { createDoctor, getAllDoctors, getDoctorById, updateDoctor, deleteDoctor };
