const userService = require('./users.service');

const getAllUsers = async (req, res) => {
  const users = await userService.getAllUsers();
  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users },
  });
};

const getDeletedUsers = async (req, res) => {
  const users = await userService.getDeletedUsers();
  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users },
  });
};

const getUserById = async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  res.status(200).json({
    status: 'success',
    data: { user },
  });
};

const createUser = async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({
    status: 'success',
    data: { user },
  });
};

const updateUser = async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);
  res.status(200).json({
    status: 'success',
    data: { user },
  });
};

const softDeleteUser = async (req, res) => {
  const user = await userService.softDeleteUser(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'User soft-deleted successfully',
    data: { user },
  });
};

const restoreUser = async (req, res) => {
  const user = await userService.restoreUser(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'User restored successfully',
    data: { user },
  });
};

const hardDeleteUser = async (req, res) => {
  await userService.hardDeleteUser(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'User permanently deleted',
  });
};

module.exports = {
  getAllUsers,
  getDeletedUsers,
  getUserById,
  createUser,
  updateUser,
  softDeleteUser,
  restoreUser,
  hardDeleteUser,
};
