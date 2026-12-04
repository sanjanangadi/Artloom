// controllers/authController.js
// Handles user registration, login, profile management, and password changes

const User = require('../models/User');
const Artisan = require('../models/Artisan');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const getJwtSecret = () => process.env.JWT_SECRET || 'artloom_dev_fallback_secret_change_in_prod';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, artisanStatus: user.artisanStatus },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

const formatUser = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  artisanStatus: user.artisanStatus,
  location: user.location,
  craftType: user.craftType,
  bio: user.bio,
  profileImage: user.profileImage,
});

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    if (!['customer', 'artisan'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role. Choose customer or artisan.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash,
      role,
      artisanStatus: role === 'artisan' ? 'pending' : 'approved',
      location: req.body.location || 'India',
      craftType: req.body.craftType || '',
      bio: req.body.bio || '',
    });

    if (role === 'artisan') {
      await Artisan.create({
        userId: user._id,
        craftSpecialisation: req.body.craftType || 'Traditional Crafts',
        region: req.body.location || 'India',
        state: req.body.state || '',
        experienceYears: Number(req.body.experienceYears) || 1,
        bio: req.body.bio || '',
        status: 'pending',
      });
    }

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: role === 'artisan'
        ? 'Registration successful! Your artisan account is pending admin approval.'
        : 'Registration successful! Welcome to Artloom.',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: formatUser(user),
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
    res.json({ success: true, user: formatUser(user) });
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
    if (phone !== undefined) updates.phone = phone.trim();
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

    if (user.role === 'artisan') {
      await Artisan.findOneAndUpdate(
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

    res.json({ success: true, message: 'Profile updated successfully.', user: formatUser(user) });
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

module.exports = { register, login, getMe, updateProfile, changePassword };
