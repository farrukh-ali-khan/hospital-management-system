const catchAsync = require('../utils/catchAsync');
const authService = require('../services/auth.service');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

const register = catchAsync(async (req, res) => {
  const user = await authService.register(req.body);
  res.status(201).json({ success: true, data: user });
});

const login = catchAsync(async (req, res) => {
  const ipAddress = req.ip;
  const result = await authService.login(req.body, ipAddress);
  res.status(200).json({ success: true, data: result });
});

const refresh = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  const result = await authService.refresh(refreshToken);
  res.status(200).json({ success: true, data: result });
});

const logout = catchAsync(async (req, res) => {
  const decoded = jwt.decode(req.token);
  await authService.logout(req.token, decoded.exp);
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

const me = catchAsync(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  });
  res.status(200).json({ success: true, data: user });
});

module.exports = { register, login, refresh, logout, me };
