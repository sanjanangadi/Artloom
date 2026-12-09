// controllers/artisanController.js
// Public verified artisan listings and profile management

const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Product = require('../models/Product');
const { formatUser } = require('./authController');

// GET /api/artisans (public) - all verified artisans
const getAllArtisans = async (req, res) => {
  try {
    const artisans = await User.find({ role: 'artisan_verified', artisanStatus: 'approved' })
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    const artisansWithDetails = await Promise.all(
      artisans.map(async (artisan) => {
        const [productCount, profile] = await Promise.all([
          Product.countDocuments({ artisanId: artisan._id, status: 'active' }),
          ArtisanProfile.findOne({ userId: artisan._id }).lean(),
        ]);
        return {
          ...artisan.toObject(),
          productCount,
          experienceYears: profile?.experienceYears || 5,
          languages: profile?.languages || ['English'],
          region: profile?.region || artisan.location,
          isVerifiedArtisan: true,
          isAadhaarVerified: Boolean(profile?.isAadhaarVerified),
          verificationStatus: profile?.verificationStatus || 'APPROVED',
        };
      })
    );

    res.json({ success: true, artisans: artisansWithDetails });
  } catch (err) {
    console.error('GetAllArtisans error:', err);
    res.status(500).json({ success: false, message: 'Error fetching artisans.' });
  }
};

// GET /api/artisans/:id (public)
const getArtisanById = async (req, res) => {
  try {
    const artisan = await User.findOne({
      _id: req.params.id,
      role: 'artisan_verified',
      artisanStatus: 'approved',
    }).select('-passwordHash');

    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    const [products, profile] = await Promise.all([
      Product.find({ artisanId: artisan._id, status: 'active' }).sort({ createdAt: -1 }),
      ArtisanProfile.findOne({ userId: artisan._id }).lean(),
    ]);

    res.json({
      success: true,
      artisan: {
        ...artisan.toObject(),
        experienceYears: profile?.experienceYears || 5,
        languages: profile?.languages || ['English'],
        region: profile?.region || artisan.location,
        isVerifiedArtisan: true,
        isAadhaarVerified: Boolean(profile?.isAadhaarVerified),
        verificationStatus: profile?.verificationStatus || 'APPROVED',
      },
      products,
    });
  } catch (err) {
    console.error('GetArtisanById error:', err);
    res.status(500).json({ success: false, message: 'Error fetching artisan.' });
  }
};

// PUT /api/artisans/profile (artisan_unverified or artisan_verified)
const updateArtisanProfile = async (req, res) => {
  try {
    const { name, phone, location, craftType, bio, experienceYears, languages } = req.body;
    const userUpdates = {};
    if (name !== undefined) userUpdates.name = name.trim();
    if (phone !== undefined) userUpdates.phone = phone.trim();
    if (location !== undefined) userUpdates.location = location.trim();
    if (craftType !== undefined) userUpdates.craftType = craftType.trim();
    if (bio !== undefined) userUpdates.bio = bio.trim();

    const updated = await User.findByIdAndUpdate(
      req.user.id,
      userUpdates,
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    const profile = await ArtisanProfile.findOneAndUpdate(
      { userId: updated._id },
      {
        craftSpecialisation: craftType || updated.craftType,
        region: location || updated.location,
        bio: bio || updated.bio,
        ...(experienceYears !== undefined ? { experienceYears: Number(experienceYears) } : {}),
        ...(languages !== undefined ? { languages } : {}),
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'Profile updated!',
      artisan: formatUser(updated, profile),
    });
  } catch (err) {
    console.error('UpdateArtisanProfile error:', err);
    res.status(500).json({ success: false, message: 'Error updating profile.' });
  }
};

module.exports = { getAllArtisans, getArtisanById, updateArtisanProfile };
