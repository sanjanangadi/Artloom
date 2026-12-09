// controllers/verificationController.js
// Step B (Aadhaar Sandbox Verification with Verhoeff Checksum) & Step C (Craft Proof Submission)

const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const OtpSession = require('../models/OtpSession');
const { isCloudinaryConfigured, uploadImageBuffer } = require('../config/cloudinary');
const { validateAadhaarNumber, maskAadhaarLast4 } = require('../utils/verhoeff');
const { formatUser } = require('./authController');

const SANDBOX_OTP = process.env.SANDBOX_OTP || '123456';
const isSandboxMode = () => process.env.NODE_ENV !== 'production' || process.env.SANDBOX_MODE === 'true';
const PROOFS_DIR = path.join(__dirname, '..', 'uploads', 'proofs');

function saveProofLocally(file) {
  if (!fs.existsSync(PROOFS_DIR)) {
    fs.mkdirSync(PROOFS_DIR, { recursive: true });
  }
  const ext = path.extname(file.originalname || '.jpg') || '.jpg';
  const safeName = `proof-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  fs.writeFileSync(path.join(PROOFS_DIR, safeName), file.buffer);
  return `/uploads/proofs/${safeName}`;
}

async function resolveCraftProofUrl(file, bodyUrl) {
  if (file) {
    if (isCloudinaryConfigured()) {
      const result = await uploadImageBuffer(file.buffer, 'artloom/craft-proofs');
      if (result?.url) return result.url;
    }
    return saveProofLocally(file);
  }
  return (bodyUrl || '').trim();
}

// POST /api/send-aadhaar-otp
const sendAadhaarOtp = async (req, res) => {
  try {
    const { aadhaarNumber, consent } = req.body;

    if (consent !== true && consent !== 'true') {
      return res.status(400).json({
        success: false,
        message: 'Mandatory consent is required before initiating Aadhaar verification.',
      });
    }

    const validation = validateAadhaarNumber(aadhaarNumber);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const { last4 } = validation;
    const consentTimestamp = new Date();

    await OtpSession.deleteMany({ target: `aadhaar:${req.user.id}`, purpose: 'aadhaar_verify' });
    await OtpSession.create({
      target: `aadhaar:${req.user.id}`,
      purpose: 'aadhaar_verify',
      userId: req.user.id,
      otpCode: SANDBOX_OTP,
      aadhaarLast4: last4,
      consentTimestamp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    res.json({
      success: true,
      aadhaarLast4: last4,
      aadhaarMasked: maskAadhaarLast4(last4),
      consentTimestamp,
      message: isSandboxMode()
        ? `Sandbox Aadhaar OTP sent for ${maskAadhaarLast4(last4)} (use OTP: ${SANDBOX_OTP}).`
        : `Aadhaar OTP sent for ${maskAadhaarLast4(last4)}.`,
      ...(isSandboxMode() ? { sandboxOtp: SANDBOX_OTP } : {}),
    });
  } catch (err) {
    console.error('SendAadhaarOtp error:', err);
    res.status(500).json({ success: false, message: 'Server error initiating Aadhaar OTP.' });
  }
};

// POST /api/verify-aadhaar-otp (Sandbox Mode)
const verifyAadhaarOtp = async (req, res) => {
  try {
    const otp = String(req.body.otp || '').trim();
    const { aadhaarNumber, consent } = req.body;

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit Aadhaar OTP.' });
    }

    const session = await OtpSession.findOne({
      target: `aadhaar:${req.user.id}`,
      purpose: 'aadhaar_verify',
      expiresAt: { $gt: new Date() },
    });

    let last4 = session?.aadhaarLast4 || null;
    let consentTimestamp = session?.consentTimestamp || null;

    // Validate Aadhaar number if supplied in this request (supports both 2-call and direct test calls)
    if (aadhaarNumber !== undefined && String(aadhaarNumber).trim() !== '') {
      const validation = validateAadhaarNumber(aadhaarNumber);
      if (!validation.valid) {
        return res.status(400).json({ success: false, message: validation.error });
      }
      if (last4 && last4 !== validation.last4) {
        return res.status(400).json({
          success: false,
          message: 'Aadhaar number does not match the active OTP verification session.',
        });
      }
      last4 = validation.last4;
    }

    if (!last4) {
      return res.status(400).json({
        success: false,
        message: 'Aadhaar verification session not found. Please enter your 12-digit Aadhaar and request an OTP first.',
      });
    }

    if (!consentTimestamp) {
      if (consent !== true && consent !== 'true') {
        return res.status(400).json({
          success: false,
          message: 'User consent checkbox must be accepted to verify Aadhaar.',
        });
      }
      consentTimestamp = new Date();
    }

    const validOtp = session ? otp === session.otpCode : isSandboxMode() && otp === SANDBOX_OTP;
    if (!validOtp) {
      return res.status(401).json({ success: false, message: 'Invalid or expired Aadhaar OTP.' });
    }

    if (session) {
      await OtpSession.deleteOne({ _id: session._id });
    }

    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const profile = await ArtisanProfile.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          aadhaarLast4: last4,
          aadhaarConsentTimestamp: consentTimestamp,
          isAadhaarVerified: true,
        },
        $setOnInsert: {
          craftSpecialisation: user.craftType || 'Traditional Crafts',
          region: user.location || 'India',
          bio: user.bio || '',
          verificationStatus: 'PENDING',
          status: 'pending',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: `Aadhaar ${maskAadhaarLast4(last4)} verified successfully in Sandbox Mode.`,
      aadhaarLast4: last4,
      aadhaarMasked: maskAadhaarLast4(last4),
      aadhaarConsentTimestamp: profile.aadhaarConsentTimestamp,
      isAadhaarVerified: profile.isAadhaarVerified,
      user: formatUser(user, profile),
      artisanProfile: profile,
    });
  } catch (err) {
    console.error('VerifyAadhaarOtp error:', err);
    res.status(500).json({ success: false, message: 'Server error verifying Aadhaar OTP.' });
  }
};

// POST /api/artisan/craft-proof (Step C: Upload craft proof & submit for admin review)
const submitCraftProof = async (req, res) => {
  try {
    const { craftProofType, craftSpecialisation, region, state, experienceYears, bio } = req.body;
    const craftProofUrl = await resolveCraftProofUrl(req.file, req.body.craftProofUrl);

    if (!craftProofUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a craft proof document (Pehchan card, UDYAM, or workshop photo) or provide a valid URL.',
      });
    }

    const userUpdates = {};
    if (craftSpecialisation) userUpdates.craftType = craftSpecialisation.trim();
    if (region) userUpdates.location = region.trim();
    if (bio) userUpdates.bio = bio.trim();
    if (req.user.role === 'artisan_unverified') {
      userUpdates.artisanStatus = 'pending';
    }

    const user = await User.findByIdAndUpdate(req.user.id, userUpdates, { new: true }).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const profileUpdates = {
      craftProofUrl,
      craftProofType: craftProofType || 'Pehchan Card',
      verificationStatus: user.role === 'artisan_verified' ? 'APPROVED' : 'PENDING',
      status: user.role === 'artisan_verified' ? 'approved' : 'pending',
      rejectionReason: '',
    };
    if (craftSpecialisation) profileUpdates.craftSpecialisation = craftSpecialisation.trim();
    if (region) profileUpdates.region = region.trim();
    if (state) profileUpdates.state = state.trim();
    if (experienceYears !== undefined && experienceYears !== '') {
      profileUpdates.experienceYears = Number(experienceYears);
    }
    if (bio) profileUpdates.bio = bio.trim();

    const profile = await ArtisanProfile.findOneAndUpdate(
      { userId: user._id },
      { $set: profileUpdates },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Craft proof submitted! An administrator will review your application shortly.',
      craftProofUrl: profile.craftProofUrl,
      user: formatUser(user, profile),
      artisanProfile: profile,
    });
  } catch (err) {
    console.error('SubmitCraftProof error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error submitting craft proof.' });
  }
};

module.exports = {
  sendAadhaarOtp,
  verifyAadhaarOtp,
  submitCraftProof,
};
