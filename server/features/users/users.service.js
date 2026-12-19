const User = require('./users.model');
const AppError = require('../../utils/AppError');

class UserService {
  // Prevent mass-assignment of privileged fields like roles, isVerified, or isDeleted
  #allowFields(body, ...allowedFields) {
    const filtered = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        filtered[key] = body[key];
      }
    }
    return filtered;
  }

  async getAllUsers() {
    return User.find().sort({ createdAt: -1 });
  }

  async getDeletedUsers() {
    return User.find({ isDeleted: true });
  }

  async getUserById(id) {
    const user = await User.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }

  async createUser(body) {
    const data = this.#allowFields(body, 'name', 'email', 'password');
    const user = await User.create(data);
    user.password = undefined;
    return user;
  }

  async updateUser(id, body) {
    const data = this.#allowFields(body, 'name', 'email');
    const user = await User.findByIdAndUpdate(id, data, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }

  async softDeleteUser(id) {
    const existingUser = await User.findById(id);
    if (!existingUser) {
      throw new AppError('User not found', 404);
    }

    if (existingUser.role === 'admin') {
      throw new AppError('Admin accounts cannot be deleted', 403);
    }

    return User.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { returnDocument: 'after' }
    );
  }

  async restoreUser(id) {
    const user = await User.findOneAndUpdate(
      { _id: id, isDeleted: true },
      { isDeleted: false },
      { returnDocument: 'after' }
    );

    if (!user) {
      throw new AppError('Deleted user not found', 404);
    }
    return user;
  }

  async hardDeleteUser(id) {
    const user =
      (await User.findById(id)) ||
      (await User.findOne({ _id: id, isDeleted: true }));

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.role === 'admin') {
      throw new AppError('Admin accounts cannot be deleted', 403);
    }

    await User.deleteOne({ _id: id });
    return user;
  }
}

module.exports = new UserService();
