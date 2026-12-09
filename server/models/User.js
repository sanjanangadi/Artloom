const mongoose = require('mongoose');

const USER_ROLES = ['customer', 'artisan_unverified', 'artisan_verified', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
      default: 'ARTLOOM Member',
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'customer',
    },
    artisanStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: function () {
        if (this.role === 'artisan_unverified') return 'pending';
        return 'approved';
      },
    },
    location: {
      type: String,
      trim: true,
      default: 'India',
    },
    craftType: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 1200,
      default: '',
    },
    profileImage: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

userSchema.statics.ROLES = USER_ROLES;

module.exports = mongoose.model('User', userSchema);
