const util = require('util');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const jwtSign = util.promisify(jwt.sign);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name must be at most 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isConfirmed: {
      type: Boolean,
      default: false,
    },
    confirmOTP: {
      type: String,
    },
    confirmOTPExpired: {
      type: Date,
    },
    resetToken: {
      type: String,
    },
    resetTokenExpired: {
      type: Date,
    },
    tokenVersion: {
      type: Number,
      default: 1,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        delete ret.isDeleted;
        delete ret.confirmOTP;
        delete ret.confirmOTPExpired;
        delete ret.resetToken;
        delete ret.resetTokenExpired;
        return ret;
      },
    },
  }
);

// Hash password automatically before saving when modified
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const rounds = Number(process.env.SALT_ROUNDS) || 10;
  this.password = await bcrypt.hash(this.password, rounds);
});

// Automatically exclude soft-deleted users unless `isDeleted` is explicitly queried
userSchema.pre(/^find/, function () {
  const filter = this.getFilter();
  if (filter.isDeleted === undefined) {
    filter.isDeleted = false;
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.generateToken = async function () {
  return jwtSign(
    {
      _id: this._id,
      role: this.role,
      tokenVersion: this.tokenVersion,
    },
    process.env.SECRET_KEY,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const User = mongoose.model('User', userSchema);

module.exports = User;
