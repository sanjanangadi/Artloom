const mongoose = require('mongoose');

const VERIFICATION_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];

const artisanProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    craftSpecialisation: {
      type: String,
      trim: true,
      default: '',
    },
    region: {
      type: String,
      trim: true,
      default: 'India',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    experienceYears: {
      type: Number,
      default: 5,
      min: 0,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    profileImage: {
      type: String,
      default: '',
    },
    // Aadhaar Sandbox Verification Fields (ONLY last 4 digits stored — never full 12-digit Aadhaar)
    aadhaarLast4: {
      type: String,
      default: null,
      validate: {
        validator: (v) => v === null || v === undefined || /^\d{4}$/.test(v),
        message: 'aadhaarLast4 must contain exactly 4 digits.',
      },
    },
    aadhaarConsentTimestamp: {
      type: Date,
      default: null,
    },
    isAadhaarVerified: {
      type: Boolean,
      default: false,
    },
    // Craft Proof Submission Fields
    craftProofUrl: {
      type: String,
      trim: true,
      default: '',
    },
    craftProofType: {
      type: String,
      enum: ['', 'Pehchan Card', 'UDYAM Certificate', 'Workshop Photo', 'Other'],
      default: '',
    },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: 'PENDING',
    },
    // Kept synchronized with verificationStatus for existing directory compatibility
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

artisanProfileSchema.pre('save', function (next) {
  if (this.isModified('verificationStatus')) {
    this.status = this.verificationStatus.toLowerCase();
  } else if (this.isModified('status')) {
    this.verificationStatus = this.status.toUpperCase();
  }
  next();
});

artisanProfileSchema.statics.VERIFICATION_STATUSES = VERIFICATION_STATUSES;

module.exports = mongoose.model('Artisan', artisanProfileSchema);
