const catchAsync = require('../utils/catchAsync');
const appointmentService = require('../services/appointment.service');
const AppError = require('../utils/AppError');

const createAppointment = catchAsync(async (req, res) => {
  const payload = { ...req.body };

  if (req.user.role === 'PATIENT') {
    const ownPatientId = await appointmentService.getPatientIdByUserId(req.user.id);
    if (!ownPatientId) {
      throw new AppError(
        'No patient profile found for this account.',
        404,
        'PATIENT_PROFILE_NOT_FOUND'
      );
    }
    payload.patientId = ownPatientId;
  } else if (!payload.patientId) {
    throw new AppError('patientId is required.', 400, 'VALIDATION_ERROR');
  }

  const appointment = await appointmentService.createAppointment(payload);
  res.status(201).json({ success: true, data: appointment });
});

const getQueueStatus = catchAsync(async (req, res) => {
  const { doctorId, date } = req.query;
  if (!doctorId) {
    throw new AppError('doctorId query param is required.', 400, 'VALIDATION_ERROR');
  }
  const status = await appointmentService.getQueueStatus(doctorId, date);
  res.status(200).json({ success: true, data: status });
});

const getAllAppointments = catchAsync(async (req, res) => {
  const { page, limit, status } = req.query;
  let { doctorId, patientId } = req.query;

  if (req.user.role === 'PATIENT') {
    patientId = await appointmentService.getPatientIdByUserId(req.user.id);
    if (!patientId) {
      return res
        .status(200)
        .json({
          success: true,
          appointments: [],
          pagination: { page: 1, limit: 20, total: 0, pages: 0 },
        });
    }
  }

  if (req.user.role === 'DOCTOR') {
    doctorId = await appointmentService.getDoctorIdByUserId(req.user.id);
    if (!doctorId) {
      return res
        .status(200)
        .json({
          success: true,
          appointments: [],
          pagination: { page: 1, limit: 20, total: 0, pages: 0 },
        });
    }
  }

  const result = await appointmentService.getAllAppointments({
    page,
    limit,
    status,
    doctorId,
    patientId,
  });
  res.status(200).json({ success: true, ...result });
});

const getAppointmentById = catchAsync(async (req, res) => {
  const appointment = await appointmentService.getAppointmentById(req.params.id);

  if (req.user.role === 'PATIENT') {
    const ownPatientId = await appointmentService.getPatientIdByUserId(req.user.id);
    if (appointment.patientId !== ownPatientId) {
      throw new AppError('You do not have permission to view this appointment.', 403, 'FORBIDDEN');
    }
  }

  if (req.user.role === 'DOCTOR') {
    const ownDoctorId = await appointmentService.getDoctorIdByUserId(req.user.id);
    if (appointment.doctorId !== ownDoctorId) {
      throw new AppError('You do not have permission to view this appointment.', 403, 'FORBIDDEN');
    }
  }

  res.status(200).json({ success: true, data: appointment });
});

const updateStatus = catchAsync(async (req, res) => {
  if (req.user.role === 'DOCTOR') {
    const appointment = await appointmentService.getAppointmentById(req.params.id);
    const ownDoctorId = await appointmentService.getDoctorIdByUserId(req.user.id);
    if (appointment.doctorId !== ownDoctorId) {
      throw new AppError(
        'You do not have permission to update this appointment.',
        403,
        'FORBIDDEN'
      );
    }
  }

  const appointment = await appointmentService.updateStatus(
    req.params.id,
    req.body.status,
    req.user.role === 'ADMIN'
  );
  res.status(200).json({ success: true, data: appointment });
});

const reschedule = catchAsync(async (req, res) => {
  if (req.user.role === 'PATIENT') {
    const appointment = await appointmentService.getAppointmentById(req.params.id);
    const ownPatientId = await appointmentService.getPatientIdByUserId(req.user.id);
    if (appointment.patientId !== ownPatientId) {
      throw new AppError(
        'You do not have permission to reschedule this appointment.',
        403,
        'FORBIDDEN'
      );
    }
  }

  const appointment = await appointmentService.reschedule(req.params.id, req.body.date);
  res.status(200).json({ success: true, data: appointment });
});

const deleteAppointment = catchAsync(async (req, res) => {
  if (req.user.role === 'PATIENT') {
    const appointment = await appointmentService.getAppointmentById(req.params.id);
    const ownPatientId = await appointmentService.getPatientIdByUserId(req.user.id);
    if (appointment.patientId !== ownPatientId) {
      throw new AppError(
        'You do not have permission to delete this appointment.',
        403,
        'FORBIDDEN'
      );
    }
  }

  await appointmentService.deleteAppointment(req.params.id);
  res.status(200).json({ success: true, message: 'Appointment deleted.' });
});

module.exports = {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateStatus,
  reschedule,
  deleteAppointment,
  getQueueStatus,
};
