const catchAsync = require('../utils/catchAsync');
const recordService = require('../services/medicalRecord.service');
const AppError = require('../utils/AppError');

const createRecord = catchAsync(async (req, res) => {
  const payload = { ...req.body };

  if (req.user.role === 'DOCTOR') {
    const ownDoctorId = await recordService.getDoctorIdByUserId(req.user.id);
    if (!ownDoctorId) {
      throw new AppError(
        'No doctor profile found for this account.',
        404,
        'DOCTOR_PROFILE_NOT_FOUND'
      );
    }
    payload.doctorId = ownDoctorId;
  } else if (!payload.doctorId) {
    throw new AppError('doctorId is required.', 400, 'VALIDATION_ERROR');
  }

  const record = await recordService.createRecord(payload);
  res.status(201).json({ success: true, data: record });
});

const getAllRecords = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  let { patientId, doctorId } = req.query;

  if (req.user.role === 'PATIENT') {
    patientId = await recordService.getPatientIdByUserId(req.user.id);
    if (!patientId) {
      return res
        .status(200)
        .json({
          success: true,
          records: [],
          pagination: { page: 1, limit: 20, total: 0, pages: 0 },
        });
    }
  }

  if (req.user.role === 'DOCTOR') {
    doctorId = await recordService.getDoctorIdByUserId(req.user.id);
    if (!doctorId) {
      return res
        .status(200)
        .json({
          success: true,
          records: [],
          pagination: { page: 1, limit: 20, total: 0, pages: 0 },
        });
    }
  }

  const result = await recordService.getAllRecords({ page, limit, patientId, doctorId });
  res.status(200).json({ success: true, ...result });
});

const getRecordById = catchAsync(async (req, res) => {
  const record = await recordService.getRecordById(req.params.id);

  if (req.user.role === 'PATIENT') {
    const ownPatientId = await recordService.getPatientIdByUserId(req.user.id);
    if (record.patientId !== ownPatientId) {
      throw new AppError('You do not have permission to view this record.', 403, 'FORBIDDEN');
    }
  }

  if (req.user.role === 'DOCTOR') {
    const ownDoctorId = await recordService.getDoctorIdByUserId(req.user.id);
    if (record.doctorId !== ownDoctorId) {
      throw new AppError('You do not have permission to view this record.', 403, 'FORBIDDEN');
    }
  }

  res.status(200).json({ success: true, data: record });
});

const updateRecord = catchAsync(async (req, res) => {
  if (req.user.role === 'DOCTOR') {
    const existing = await recordService.getRecordById(req.params.id);
    const ownDoctorId = await recordService.getDoctorIdByUserId(req.user.id);
    if (existing.doctorId !== ownDoctorId) {
      throw new AppError('You do not have permission to edit this record.', 403, 'FORBIDDEN');
    }
  }

  const record = await recordService.updateRecord(req.params.id, req.body);
  res.status(200).json({ success: true, data: record });
});

module.exports = { createRecord, getAllRecords, getRecordById, updateRecord };
