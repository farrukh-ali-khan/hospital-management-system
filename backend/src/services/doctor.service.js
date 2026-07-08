const argon2 = require('argon2');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const userSelect = { id: true, name: true, email: true, isActive: true };

const createDoctor = async (data) => {
  const { name, email, password, ...doctorFields } = data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('Email already registered.', 409, 'EMAIL_EXISTS');
  }

  if (doctorFields.departmentId) {
    const dept = await prisma.department.findUnique({ where: { id: doctorFields.departmentId } });
    if (!dept) throw new AppError('Department not found.', 404, 'DEPARTMENT_NOT_FOUND');
  }

  const passwordHash = await argon2.hash(password);

  const doctor = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { name, email, passwordHash, role: 'DOCTOR' },
    });

    return tx.doctor.create({
      data: { userId: user.id, ...doctorFields },
      include: { user: { select: userSelect }, department: true },
    });
  });

  logger.info('New doctor created', { doctorId: doctor.id });
  return doctor;
};

const getAllDoctors = async ({ page = 1, limit = 20, search = '', specialization = '' }) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(search && {
      user: {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      },
    }),
    ...(specialization && { specialization: { contains: specialization, mode: 'insensitive' } }),
  };

  const [doctors, total] = await Promise.all([
    prisma.doctor.findMany({
      where,
      skip,
      take: Number(limit),
      include: { user: { select: userSelect }, department: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.doctor.count({ where }),
  ]);

  return {
    doctors,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getDoctorById = async (id) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: { user: { select: userSelect }, department: true },
  });

  if (!doctor) {
    throw new AppError('Doctor not found.', 404, 'DOCTOR_NOT_FOUND');
  }
  return doctor;
};

const updateDoctor = async (id, data) => {
  await getDoctorById(id);

  if (data.departmentId) {
    const dept = await prisma.department.findUnique({ where: { id: data.departmentId } });
    if (!dept) throw new AppError('Department not found.', 404, 'DEPARTMENT_NOT_FOUND');
  }

  const updated = await prisma.doctor.update({
    where: { id },
    data,
    include: { user: { select: userSelect }, department: true },
  });

  logger.info('Doctor updated', { doctorId: id });
  return updated;
};

const deleteDoctor = async (id) => {
  const doctor = await getDoctorById(id);
  await prisma.user.delete({ where: { id: doctor.userId } });
  logger.info('Doctor deleted', { doctorId: id });
};

module.exports = { createDoctor, getAllDoctors, getDoctorById, updateDoctor, deleteDoctor };
