const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const notificationService = require('./notification.service');
const { isWithinAvailability } = require('../utils/schedule');

const includeRelations = {
  patient: { include: { user: { select: { id: true, name: true, email: true } } } },
  doctor: { include: { user: { select: { id: true, name: true, email: true } } } },
};

const getDayBounds = (date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return [start, end];
};

const checkDoctorConflict = async (doctorId, date, excludeAppointmentId = null) => {
  const conflict = await prisma.appointment.findFirst({
    where: {
      doctorId,
      date: new Date(date),
      status: { not: 'CANCELLED' },
      ...(excludeAppointmentId && { id: { not: excludeAppointmentId } }),
    },
  });

  if (conflict) {
    throw new AppError(
      'This doctor already has an appointment at the selected time slot.',
      409,
      'APPOINTMENT_CONFLICT'
    );
  }
};

const checkPatientDuplicateForDay = async (
  patientId,
  doctorId,
  date,
  excludeAppointmentId = null
) => {
  const [dayStart, dayEnd] = getDayBounds(date);
  const existing = await prisma.appointment.findFirst({
    where: {
      patientId,
      doctorId,
      date: { gte: dayStart, lte: dayEnd },
      status: { not: 'CANCELLED' },
      ...(excludeAppointmentId && { id: { not: excludeAppointmentId } }),
    },
  });

  if (existing) {
    throw new AppError(
      'You already have an appointment with this doctor on this day.',
      409,
      'DUPLICATE_APPOINTMENT_SAME_DAY'
    );
  }
};

const createAppointment = async ({ patientId, doctorId, date, reason, paymentPreference }) => {
  const [patient, doctor] = await Promise.all([
    prisma.patient.findUnique({ where: { id: patientId } }),
    prisma.doctor.findUnique({ where: { id: doctorId } }),
  ]);

  if (!patient) throw new AppError('Patient not found.', 404, 'PATIENT_NOT_FOUND');
  if (!doctor) throw new AppError('Doctor not found.', 404, 'DOCTOR_NOT_FOUND');

  const appointmentDate = new Date(date);
  if (appointmentDate < new Date()) {
    throw new AppError('Appointment date cannot be in the past.', 400, 'INVALID_DATE');
  }

  if (!isWithinAvailability(doctor.availability, appointmentDate)) {
    throw new AppError(
      'This doctor is not available at the selected day/time. Please check their schedule.',
      400,
      'OUTSIDE_DOCTOR_AVAILABILITY'
    );
  }

  await checkDoctorConflict(doctorId, date);
  await checkPatientDuplicateForDay(patientId, doctorId, appointmentDate);

  const [dayStart, dayEnd] = getDayBounds(appointmentDate);

  const appointment = await prisma.$transaction(async (tx) => {
    const existingCount = await tx.appointment.count({
      where: { doctorId, date: { gte: dayStart, lte: dayEnd }, status: { not: 'CANCELLED' } },
    });

    return tx.appointment.create({
      data: {
        patientId,
        doctorId,
        date: appointmentDate,
        reason,
        status: 'PENDING',
        tokenNumber: existingCount + 1,
        paymentPreference: paymentPreference || 'PAY_LATER',
      },
      include: includeRelations,
    });
  });

  logger.info('Appointment created', {
    appointmentId: appointment.id,
    doctorId,
    patientId,
    tokenNumber: appointment.tokenNumber,
  });
  return appointment;
};

const getAllAppointments = async ({ page = 1, limit = 20, status, doctorId, patientId }) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(status && { status }),
    ...(doctorId && { doctorId }),
    ...(patientId && { patientId }),
  };

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      skip,
      take: Number(limit),
      include: includeRelations,
      orderBy: { date: 'asc' },
    }),
    prisma.appointment.count({ where }),
  ]);

  return {
    appointments,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getAppointmentById = async (id) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: includeRelations,
  });

  if (!appointment) {
    throw new AppError('Appointment not found.', 404, 'APPOINTMENT_NOT_FOUND');
  }
  return appointment;
};

const updateStatus = async (id, status, isAdminOverride = false) => {
  const appointment = await getAppointmentById(id);

  const isTerminal = appointment.status === 'COMPLETED' || appointment.status === 'CANCELLED';

  if (isTerminal && !isAdminOverride) {
    throw new AppError(
      `Cannot change status of a ${appointment.status.toLowerCase()} appointment.`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status },
    include: includeRelations,
  });

  logger.info('Appointment status updated', { appointmentId: id, status, isAdminOverride });

  if (status === 'CONFIRMED') {
    await notificationService.notifyUser({
      userId: updated.patient.userId,
      message: `Your appointment with Dr. ${updated.doctor.user.name} on ${new Date(updated.date).toLocaleString()} has been confirmed.`,
      type: 'APPOINTMENT_CONFIRMED',
      email: updated.patient.user.email,
      subject: 'Appointment Confirmed',
    });
  }

  return updated;
};

const reschedule = async (id, newDate) => {
  const appointment = await getAppointmentById(id);

  if (appointment.status === 'COMPLETED' || appointment.status === 'CANCELLED') {
    throw new AppError(
      `Cannot reschedule a ${appointment.status.toLowerCase()} appointment.`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  const newDateObj = new Date(newDate);
  if (newDateObj < new Date()) {
    throw new AppError('Appointment date cannot be in the past.', 400, 'INVALID_DATE');
  }

  const doctor = await prisma.doctor.findUnique({ where: { id: appointment.doctorId } });
  if (!isWithinAvailability(doctor.availability, newDateObj)) {
    throw new AppError(
      'This doctor is not available at the selected day/time. Please check their schedule.',
      400,
      'OUTSIDE_DOCTOR_AVAILABILITY'
    );
  }

  await checkDoctorConflict(appointment.doctorId, newDate, id);
  await checkPatientDuplicateForDay(appointment.patientId, appointment.doctorId, newDateObj, id);

  const [dayStart, dayEnd] = getDayBounds(newDateObj);

  const updated = await prisma.$transaction(async (tx) => {
    const existingCount = await tx.appointment.count({
      where: {
        doctorId: appointment.doctorId,
        date: { gte: dayStart, lte: dayEnd },
        status: { not: 'CANCELLED' },
        id: { not: id },
      },
    });

    return tx.appointment.update({
      where: { id },
      data: { date: newDateObj, status: 'PENDING', tokenNumber: existingCount + 1 },
      include: includeRelations,
    });
  });

  logger.info('Appointment rescheduled', {
    appointmentId: id,
    newDate,
    newTokenNumber: updated.tokenNumber,
  });
  return updated;
};

const deleteAppointment = async (id) => {
  await getAppointmentById(id);
  await prisma.appointment.delete({ where: { id } });
  logger.info('Appointment deleted', { appointmentId: id });
};

const getPatientIdByUserId = async (userId) => {
  const patient = await prisma.patient.findUnique({ where: { userId } });
  return patient?.id || null;
};

const getDoctorIdByUserId = async (userId) => {
  const doctor = await prisma.doctor.findUnique({ where: { userId } });
  return doctor?.id || null;
};

const getQueueStatus = async (doctorId, dateStr) => {
  const referenceDate = dateStr ? new Date(dateStr) : new Date();
  const [dayStart, dayEnd] = getDayBounds(referenceDate);

  const appointments = await prisma.appointment.findMany({
    where: { doctorId, date: { gte: dayStart, lte: dayEnd }, status: { not: 'CANCELLED' } },
    orderBy: { tokenNumber: 'asc' },
    select: { tokenNumber: true, status: true },
  });

  const nextInLine = appointments.find((a) => a.status !== 'COMPLETED');

  return {
    totalToday: appointments.length,
    currentServingToken: nextInLine ? nextInLine.tokenNumber : null,
  };
};

module.exports = {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateStatus,
  reschedule,
  deleteAppointment,
  getPatientIdByUserId,
  getDoctorIdByUserId,
  getQueueStatus,
};
