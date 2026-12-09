// controllers/authController.js
// Handles Mobile OTP Login/Signup, Email+Password Registration/Login, and Profile Management

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const OtpSession = require('../models/OtpSession');
const { maskAadhaarLast4 } = require('../utils/verhoeff');

const SANDBOX_OTP = process.env.SANDBOX_OTP || '123456';
const isSandboxMode = () => process.env.NODE_ENV !== 'production' || process.env.SANDBOX_MODE === 'true';
const getJwtSecret = () => process.env.JWT_SECRET || 'artloom_dev_fallback_secret_change_in_prod';

function normalizePhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

function isValidPhone(digits) {
  return /^\d{10}$/.test(digits);
}

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      artisanStatus: user.artisanStatus,
      phone: user.phone,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

const formatUser = (user, artisanProfile = null) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email || '',
  phone: user.phone,
  isPhoneVerified: Boolean(user.isPhoneVerified),
  role: user.role,
  artisanStatus: user.artisanStatus,
  location: user.location,
  craftType: user.craftType,
  bio: user.bio,
  profileImage: user.profileImage,
  artisanProfile: artisanProfile
    ? {
        id: artisanProfile._id,
        craftSpecialisation: artisanProfile.craftSpecialisation,
        region: artisanProfile.region,
        state: artisanProfile.state,
        experienceYears: artisanProfile.experienceYears,
        aadhaarLast4: artisanProfile.aadhaarLast4 || null,
        aadhaarMasked: artisanProfile.aadhaarLast4 ? maskAadhaarLast4(artisanProfile.aadhaarLast4) : null,
        aadhaarConsentTimestamp: artisanProfile.aadhaarConsentTimestamp || null,
        isAadhaarVerified: Boolean(artisanProfile.isAadhaarVerified),
        craftProofUrl: artisanProfile.craftProofUrl || '',
        craftProofType: artisanProfile.craftProofType || '',
        verificationStatus: artisanProfile.verificationStatus || 'PENDING',
        rejectionReason: artisanProfile.rejectionReason || '',
        reviewedAt: artisanProfile.reviewedAt || null,
      }
    : null,
});

async function ensureArtisanProfile(user, extra = {}) {
  let profile = await ArtisanProfile.findOne({ userId: user._id });
  if (!profile) {
    profile = await ArtisanProfile.create({
      userId: user._id,
      craftSpecialisation: extra.craftType || user.craftType || 'Traditional Crafts',
      region: extra.location || user.location || 'India',
      state: extra.state || '',
      experienceYears: Number(extra.experienceYears) || 1,
      bio: extra.bio || user.bio || '',
      verificationStatus: user.role === 'artisan_verified' ? 'APPROVED' : 'PENDING',
      status: user.role === 'artisan_verified' ? 'approved' : 'pending',
    });
  }
  return profile;
}

// POST /api/auth/send-otp (Step A: Mobile OTP)
const sendMobileOtp = async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
    }

    await OtpSession.deleteMany({ target: `phone:${phone}`, purpose: 'mobile_login' });
    await OtpSession.create({
      target: `phone:${phone}`,
      purpose: 'mobile_login',
      otpCode: SANDBOX_OTP,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const existingUser = await User.findOne({ phone }).select('role name');

    res.json({
      success: true,
      message: isSandboxMode()
        ? `OTP sent to +91-${phone} (Sandbox OTP: ${SANDBOX_OTP}).`
        : `OTP sent to +91-${phone}.`,
      isNewUser: !existingUser,
      existingRole: existingUser?.role || null,
      ...(isSandboxMode() ? { sandboxOtp: SANDBOX_OTP } : {}),
    });
  } catch (err) {
    console.error('SendMobileOtp error:', err);
    res.status(500).json({ success: false, message: 'Server error sending OTP.' });
  }
};

// POST /api/auth/verify-otp (Step A: Mobile OTP Login/Signup)
const verifyMobileOtp = async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    const otp = String(req.body.otp || '').trim();
    const requestedRole = req.body.role;

    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number.' });
    }
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit OTP.' });
    }

    const session = await OtpSession.findOne({
      target: `phone:${phone}`,
      purpose: 'mobile_login',
      expiresAt: { $gt: new Date() },
    });

    const validOtp = session ? otp === session.otpCode : isSandboxMode() && otp === SANDBOX_OTP;
    if (!validOtp) {
      return res.status(401).json({ success: false, message: 'Invalid or expired OTP.' });
    }

    if (session) {
      await OtpSession.deleteOne({ _id: session._id });
    }

    let user = await User.findOne({ phone });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // Strict role assignment: signup can only yield 'customer' or 'artisan_unverified'
      let assignedRole = 'customer';
      if (requestedRole === 'artisan' || requestedRole === 'artisan_unverified') {
        assignedRole = 'artisan_unverified';
      } else if (requestedRole && requestedRole !== 'customer') {
        return res.status(400).json({
          success: false,
          message: 'Signup role must be customer or artisan_unverified.',
        });
      }

      const defaultName = assignedRole === 'artisan_unverified' ? `Artisan ${phone.slice(-4)}` : `Customer ${phone.slice(-4)}`;
      user = await User.create({
        name: (req.body.name || defaultName).trim(),
        ...(req.body.email ? { email: req.body.email.toLowerCase().trim() } : {}),
        phone,
        isPhoneVerified: true,
        role: assignedRole,
        artisanStatus: assignedRole === 'artisan_unverified' ? 'pending' : 'approved',
        location: (req.body.location || 'India').trim(),
        craftType: (req.body.craftType || '').trim(),
        bio: (req.body.bio || '').trim(),
      });
    } else if (!user.isPhoneVerified) {
      user.isPhoneVerified = true;
      await user.save();
    }

    let artisanProfile = null;
    if (['artisan_unverified', 'artisan_verified'].includes(user.role)) {
      artisanProfile = await ensureArtisanProfile(user, req.body);
    }

    const token = generateToken(user);
    res.status(isNewUser ? 201 : 200).json({
      success: true,
      isNewUser,
      message: isNewUser
        ? user.role === 'artisan_unverified'
          ? 'Mobile verified! Complete Aadhaar and craft proof verification to unlock selling.'
          : 'Mobile verified! Welcome to ARTLOOM.'
        : 'Logged in via Mobile OTP!',
      token,
      user: formatUser(user, artisanProfile),
    });
  } catch (err) {
    console.error('VerifyMobileOtp error:', err);
    res.status(500).json({ success: false, message: 'Server error verifying OTP.' });
  }
};

// POST /api/auth/verify-phone-otp (protected: verify phone for existing logged-in user)
const verifyLoggedInPhoneOtp = async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone || req.user.phone);
    const otp = String(req.body.otp || '').trim();
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: 'Valid 10-digit phone number is required.' });
    }
    const session = await OtpSession.findOne({
      target: `phone:${phone}`,
      purpose: 'mobile_login',
      expiresAt: { $gt: new Date() },
    });
    const validOtp = session ? otp === session.otpCode : isSandboxMode() && otp === SANDBOX_OTP;
    if (!validOtp) {
      return res.status(401).json({ success: false, message: 'Invalid or expired OTP.' });
    }
    if (session) await OtpSession.deleteOne({ _id: session._id });

    const conflict = await User.findOne({ phone, _id: { $ne: req.user.id } });
    if (conflict) {
      return res.status(409).json({ success: false, message: 'This phone number is linked to another account.' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { phone, isPhoneVerified: true },
      { new: true, runValidators: true }
    );
    const profile = ['artisan_unverified', 'artisan_verified'].includes(user.role)
      ? await ArtisanProfile.findOne({ userId: user._id })
      : null;

    res.json({
      success: true,
      message: 'Mobile number verified successfully.',
      token: generateToken(user),
      user: formatUser(user, profile),
    });
  } catch (err) {
    console.error('VerifyLoggedInPhoneOtp error:', err);
    res.status(500).json({ success: false, message: 'Server error verifying mobile number.' });
  }
};

// POST /api/auth/register (Email + Password signup, assigns customer or artisan_unverified)
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const phone = normalizePhone(req.body.phone);

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit phone number.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    if (!['customer', 'artisan', 'artisan_unverified'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role. Choose customer or artisan.' });
    }

    const normalizedRole = role === 'customer' ? 'customer' : 'artisan_unverified';
    const normalizedEmail = email.toLowerCase().trim();

    const [existingEmail, existingPhone] = await Promise.all([
      User.findOne({ email: normalizedEmail }),
      User.findOne({ phone }),
    ]);
    if (existingEmail) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    if (existingPhone) {
      return res.status(409).json({ success: false, message: 'An account with this phone number already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      isPhoneVerified: Boolean(req.body.isPhoneVerified),
      passwordHash,
      role: normalizedRole,
      artisanStatus: normalizedRole === 'artisan_unverified' ? 'pending' : 'approved',
      location: req.body.location || 'India',
      craftType: req.body.craftType || '',
      bio: req.body.bio || '',
    });

    let artisanProfile = null;
    if (normalizedRole === 'artisan_unverified') {
      artisanProfile = await ensureArtisanProfile(user, req.body);
    }

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message:
        normalizedRole === 'artisan_unverified'
          ? 'Registration successful! Complete Aadhaar & craft proof verification to unlock selling.'
          : 'Registration successful! Welcome to Artloom.',
      token,
      user: formatUser(user, artisanProfile),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// POST /api/auth/login (Email + Password)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user || !user.passwordHash) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const artisanProfile = ['artisan_unverified', 'artisan_verified'].includes(user.role)
      ? await ArtisanProfile.findOne({ userId: user._id })
      : null;

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: formatUser(user, artisanProfile),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// GET /api/auth/me (protected)
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    const artisanProfile = ['artisan_unverified', 'artisan_verified'].includes(user.role)
      ? await ArtisanProfile.findOne({ userId: user._id })
      : null;
    res.json({
      success: true,
      token: generateToken(user),
      user: formatUser(user, artisanProfile),
    });
  } catch (err) {
    console.error('GetMe error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/auth/profile (protected)
const updateProfile = async (req, res) => {
  try {
    const { name, phone, location, craftType, bio, experienceYears } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (phone !== undefined) updates.phone = normalizePhone(phone);
    if (location !== undefined) updates.location = location.trim();
    if (craftType !== undefined) updates.craftType = craftType.trim();
    if (bio !== undefined) updates.bio = bio.trim();

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    let artisanProfile = null;
    if (['artisan_unverified', 'artisan_verified'].includes(user.role)) {
      artisanProfile = await ArtisanProfile.findOneAndUpdate(
        { userId: user._id },
        {
          craftSpecialisation: user.craftType,
          region: user.location,
          bio: user.bio,
          ...(experienceYears !== undefined ? { experienceYears: Number(experienceYears) } : {}),
        },
        { upsert: true, new: true }
      );
    }

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: formatUser(user, artisanProfile),
    });
  } catch (err) {
    console.error('UpdateProfile error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/auth/change-password (protected)
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (!user.passwordHash) {
      return res.status(400).json({ success: false, message: 'This account uses Mobile OTP login and has no password set.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    console.error('ChangePassword error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  sendMobileOtp,
  verifyMobileOtp,
  verifyLoggedInPhoneOtp,
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  formatUser,
  generateToken,
};
