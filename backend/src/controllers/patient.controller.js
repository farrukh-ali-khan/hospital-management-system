const catchAsync = require('../utils/catchAsync');
const patientService = require('../services/patient.service');

const createPatient = catchAsync(async (req, res) => {
  const patient = await patientService.createPatient(req.body);
  res.status(201).json({ success: true, data: patient });
});

const getAllPatients = catchAsync(async (req, res) => {
  const { page, limit, search } = req.query;
  const result = await patientService.getAllPatients({ page, limit, search });
  res.status(200).json({ success: true, ...result });
});

const getPatientById = catchAsync(async (req, res) => {
  const patient = await patientService.getPatientById(req.params.id);
  res.status(200).json({ success: true, data: patient });
});

const updatePatient = catchAsync(async (req, res) => {
  const patient = await patientService.updatePatient(req.params.id, req.body);
  res.status(200).json({ success: true, data: patient });
});

const deletePatient = catchAsync(async (req, res) => {
  await patientService.deletePatient(req.params.id);
  res.status(200).json({ success: true, message: 'Patient deleted successfully.' });
});

module.exports = { createPatient, getAllPatients, getPatientById, updatePatient, deletePatient };
