const catchAsync = require('../utils/catchAsync');
const roomService = require('../services/room.service');

const createRoom = catchAsync(async (req, res) => {
  const room = await roomService.createRoom(req.body);
  res.status(201).json({ success: true, data: room });
});

const getAllRooms = catchAsync(async (req, res) => {
  const { page, limit, status, type } = req.query;
  const result = await roomService.getAllRooms({ page, limit, status, type });
  res.status(200).json({ success: true, ...result });
});

const getRoomById = catchAsync(async (req, res) => {
  const room = await roomService.getRoomById(req.params.id);
  res.status(200).json({ success: true, data: room });
});

const admitPatient = catchAsync(async (req, res) => {
  const room = await roomService.admitPatient(req.params.id, req.body.patientId);
  res.status(200).json({ success: true, data: room });
});

const dischargePatient = catchAsync(async (req, res) => {
  const room = await roomService.dischargePatient(req.params.id);
  res.status(200).json({ success: true, data: room });
});

const updateRoom = catchAsync(async (req, res) => {
  const room = await roomService.updateRoom(req.params.id, req.body);
  res.status(200).json({ success: true, data: room });
});

const deleteRoom = catchAsync(async (req, res) => {
  await roomService.deleteRoom(req.params.id);
  res.status(200).json({ success: true, message: 'Room deleted.' });
});

module.exports = {
  createRoom,
  getAllRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  admitPatient,
  dischargePatient,
};
