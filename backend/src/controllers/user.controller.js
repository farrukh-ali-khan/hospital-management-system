const catchAsync = require('../utils/catchAsync');
const userService = require('../services/user.service');

const createStaffUser = catchAsync(async (req, res) => {
  const user = await userService.createStaffUser(req.body);
  res.status(201).json({ success: true, data: user });
});

const getAllUsers = catchAsync(async (req, res) => {
  const { page, limit, role } = req.query;
  const result = await userService.getAllUsers({ page, limit, role });
  res.status(200).json({ success: true, ...result });
});

const deactivateUser = catchAsync(async (req, res) => {
  const user = await userService.deactivateUser(req.params.id);
  res.status(200).json({ success: true, data: user });
});

module.exports = { createStaffUser, getAllUsers, deactivateUser };
