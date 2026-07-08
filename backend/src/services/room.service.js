const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const includeRelations = {
  patient: { include: { user: { select: { id: true, name: true, email: true } } } },
};

const createRoom = async ({ roomNo, type }) => {
  const existing = await prisma.room.findUnique({ where: { roomNo } });
  if (existing) {
    throw new AppError('A room with this number already exists.', 409, 'ROOM_EXISTS');
  }

  const room = await prisma.room.create({ data: { roomNo, type } });
  logger.info('Room created', { roomId: room.id, roomNo });
  return room;
};

const getAllRooms = async ({ page = 1, limit = 20, status, type }) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(status && { status }),
    ...(type && { type: { contains: type, mode: 'insensitive' } }),
  };

  const [rooms, total] = await Promise.all([
    prisma.room.findMany({
      where,
      skip,
      take: Number(limit),
      include: includeRelations,
      orderBy: { roomNo: 'asc' },
    }),
    prisma.room.count({ where }),
  ]);

  return {
    rooms,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getRoomById = async (id) => {
  const room = await prisma.room.findUnique({ where: { id }, include: includeRelations });
  if (!room) {
    throw new AppError('Room not found.', 404, 'ROOM_NOT_FOUND');
  }
  return room;
};

const admitPatient = async (roomId, patientId) => {
  const room = await getRoomById(roomId);

  if (room.status === 'OCCUPIED') {
    throw new AppError('Room is already occupied.', 409, 'ROOM_OCCUPIED');
  }
  if (room.status === 'MAINTENANCE') {
    throw new AppError(
      'Room is under maintenance and cannot be assigned.',
      409,
      'ROOM_UNAVAILABLE'
    );
  }

  const patient = await prisma.patient.findUnique({ where: { id: patientId } });
  if (!patient) {
    throw new AppError('Patient not found.', 404, 'PATIENT_NOT_FOUND');
  }

  const existingRoom = await prisma.room.findFirst({
    where: { patientId, status: 'OCCUPIED' },
  });
  if (existingRoom) {
    throw new AppError(
      `Patient is already admitted in room ${existingRoom.roomNo}.`,
      409,
      'PATIENT_ALREADY_ADMITTED'
    );
  }

  const updated = await prisma.room.update({
    where: { id: roomId },
    data: { status: 'OCCUPIED', patientId },
    include: includeRelations,
  });

  logger.info('Patient admitted to room', { roomId, patientId });
  return updated;
};

const dischargePatient = async (roomId) => {
  const room = await getRoomById(roomId);

  if (room.status !== 'OCCUPIED') {
    throw new AppError('Room is not currently occupied.', 400, 'ROOM_NOT_OCCUPIED');
  }

  const updated = await prisma.room.update({
    where: { id: roomId },
    data: { status: 'AVAILABLE', patientId: null },
    include: includeRelations,
  });

  logger.info('Patient discharged from room', { roomId });
  return updated;
};

const updateRoom = async (id, data) => {
  await getRoomById(id);

  if (data.roomNo) {
    const existing = await prisma.room.findUnique({ where: { roomNo: data.roomNo } });
    if (existing && existing.id !== id) {
      throw new AppError('A room with this number already exists.', 409, 'ROOM_EXISTS');
    }
  }

  const updated = await prisma.room.update({
    where: { id },
    data,
    include: includeRelations,
  });

  logger.info('Room updated', { roomId: id });
  return updated;
};

const deleteRoom = async (id) => {
  const room = await getRoomById(id);

  if (room.status === 'OCCUPIED') {
    throw new AppError(
      'Cannot delete an occupied room. Discharge the patient first.',
      409,
      'ROOM_OCCUPIED'
    );
  }

  await prisma.room.delete({ where: { id } });
  logger.info('Room deleted', { roomId: id });
};

module.exports = {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  admitPatient,
  dischargePatient,
};
