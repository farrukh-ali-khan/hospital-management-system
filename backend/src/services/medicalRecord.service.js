const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const includeRelations = {
  patient: { include: { user: { select: { id: true, name: true, email: true } } } },
  doctor: { include: { user: { select: { id: true, name: true, email: true } } } },
  appointment: true,
};

const createRecord = async ({
  patientId,
  doctorId,
  appointmentId,
  diagnosis,
  prescription,
  notes,
}) => {
  const [patient, doctor] = await Promise.all([
    prisma.patient.findUnique({ where: { id: patientId } }),
    prisma.doctor.findUnique({ where: { id: doctorId } }),
  ]);

  if (!patient) throw new AppError('Patient not found.', 404, 'PATIENT_NOT_FOUND');
  if (!doctor) throw new AppError('Doctor not found.', 404, 'DOCTOR_NOT_FOUND');

  if (appointmentId) {
    const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) throw new AppError('Appointment not found.', 404, 'APPOINTMENT_NOT_FOUND');

    const existingRecord = await prisma.medicalRecord.findUnique({ where: { appointmentId } });
    if (existingRecord) {
      throw new AppError(
        'A medical record already exists for this appointment.',
        409,
        'RECORD_ALREADY_EXISTS'
      );
    }
  }

  const record = await prisma.medicalRecord.create({
    data: { patientId, doctorId, appointmentId, diagnosis, prescription, notes },
    include: includeRelations,
  });

  if (appointmentId) {
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: 'COMPLETED' },
    });
  }

  logger.info('Medical record created', { recordId: record.id, patientId, doctorId });
  return record;
};

const getAllRecords = async ({ page = 1, limit = 20, patientId, doctorId }) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(patientId && { patientId }),
    ...(doctorId && { doctorId }),
  };

  const [records, total] = await Promise.all([
    prisma.medicalRecord.findMany({
      where,
      skip,
      take: Number(limit),
      include: includeRelations,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.medicalRecord.count({ where }),
  ]);

  return {
    records,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getRecordById = async (id) => {
  const record = await prisma.medicalRecord.findUnique({
    where: { id },
    include: includeRelations,
  });

  if (!record) {
    throw new AppError('Medical record not found.', 404, 'RECORD_NOT_FOUND');
  }
  return record;
};

const updateRecord = async (id, data) => {
  await getRecordById(id);

  const updated = await prisma.medicalRecord.update({
    where: { id },
    data,
    include: includeRelations,
  });

  logger.info('Medical record updated', { recordId: id });
  return updated;
};

const getPatientIdByUserId = async (userId) => {
  const patient = await prisma.patient.findUnique({ where: { userId } });
  return patient?.id || null;
};

const getDoctorIdByUserId = async (userId) => {
  const doctor = await prisma.doctor.findUnique({ where: { userId } });
  return doctor?.id || null;
};

module.exports = {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  getPatientIdByUserId,
  getDoctorIdByUserId,
};
