const argon2 = require('argon2');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const createPatient = async (data) => {
  const { name, email, password, ...patientFields } = data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('Email already registered.', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await argon2.hash(password);

  const patient = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { name, email, passwordHash, role: 'PATIENT' },
    });

    return tx.patient.create({
      data: {
        userId: user.id,
        ...patientFields,
        dob: patientFields.dob ? new Date(patientFields.dob) : undefined,
      },
      include: { user: { select: { id: true, name: true, email: true, isActive: true } } },
    });
  });

  logger.info('New patient created', { patientId: patient.id });
  return patient;
};

const getAllPatients = async ({ page = 1, limit = 20, search = '' }) => {
  const skip = (page - 1) * limit;

  const where = search
    ? {
        user: {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        },
      }
    : {};

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      skip,
      take: Number(limit),
      include: { user: { select: { id: true, name: true, email: true, isActive: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.patient.count({ where }),
  ]);

  return {
    patients,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getPatientById = async (id) => {
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true, isActive: true } } },
  });

  if (!patient) {
    throw new AppError('Patient not found.', 404, 'PATIENT_NOT_FOUND');
  }
  return patient;
};

const updatePatient = async (id, data) => {
  await getPatientById(id);

  const updated = await prisma.patient.update({
    where: { id },
    data: { ...data, dob: data.dob ? new Date(data.dob) : undefined },
    include: { user: { select: { id: true, name: true, email: true, isActive: true } } },
  });

  logger.info('Patient updated', { patientId: id });
  return updated;
};

const deletePatient = async (id) => {
  const patient = await getPatientById(id);
  await prisma.user.delete({ where: { id: patient.userId } });
  logger.info('Patient deleted', { patientId: id });
};

module.exports = { createPatient, getAllPatients, getPatientById, updatePatient, deletePatient };
