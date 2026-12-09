// models/OtpSession.js
// Stores temporary sandbox OTP sessions for Mobile OTP login and Aadhaar verification.
// Never stores the full 12-digit Aadhaar number — only aadhaarLast4.

const mongoose = require('mongoose');

const otpSessionSchema = new mongoose.Schema(
  {
    target: {
      type: String,
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ['mobile_login', 'aadhaar_verify'],
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    otpCode: {
      type: String,
      required: true,
    },
    aadhaarLast4: {
      type: String,
      match: /^\d{4}$/,
      default: null,
    },
    consentTimestamp: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('OtpSession', otpSessionSchema);
