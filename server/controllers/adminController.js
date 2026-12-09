// controllers/adminController.js
// Admin dashboard - manage users, artisan verification, products, categories, orders, enquiries, contacts

const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Enquiry = require('../models/Enquiry');
const ContactMessage = require('../models/ContactMessage');
const { maskAadhaarLast4 } = require('../utils/verhoeff');

const ARTISAN_ROLES = ['artisan_unverified', 'artisan_verified'];

function enrichArtisanRecord(userDoc, profileDoc) {
  const userObj = userDoc.toObject ? userDoc.toObject() : userDoc;
  return {
    ...userObj,
    artisanProfile: profileDoc
      ? {
          id: profileDoc._id,
          craftSpecialisation: profileDoc.craftSpecialisation,
          region: profileDoc.region,
          state: profileDoc.state,
          experienceYears: profileDoc.experienceYears,
          aadhaarLast4: profileDoc.aadhaarLast4 || null,
          aadhaarMasked: profileDoc.aadhaarLast4 ? maskAadhaarLast4(profileDoc.aadhaarLast4) : null,
          aadhaarConsentTimestamp: profileDoc.aadhaarConsentTimestamp || null,
          isAadhaarVerified: Boolean(profileDoc.isAadhaarVerified),
          craftProofUrl: profileDoc.craftProofUrl || '',
          craftProofType: profileDoc.craftProofType || '',
          verificationStatus: profileDoc.verificationStatus || 'PENDING',
          rejectionReason: profileDoc.rejectionReason || '',
          reviewedAt: profileDoc.reviewedAt || null,
        }
      : null,
  };
}

async function attachProfiles(users) {
  const userIds = users.map((u) => u._id);
  const profiles = await ArtisanProfile.find({ userId: { $in: userIds } }).lean();
  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
  return users.map((u) => enrichArtisanRecord(u, profileMap.get(u._id.toString()) || null));
}

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalArtisans,
      pendingArtisans,
      totalProducts,
      totalCategories,
      totalOrders,
      totalEnquiries,
      totalContacts,
      revenueAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'artisan_verified' }),
      User.countDocuments({ role: 'artisan_unverified' }),
      Product.countDocuments({ status: 'active' }),
      Category.countDocuments(),
      Order.countDocuments(),
      Enquiry.countDocuments(),
      ContactMessage.countDocuments(),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalArtisans,
        pendingArtisans,
        totalProducts,
        totalCategories,
        totalOrders,
        totalEnquiries,
        totalContacts,
        totalRevenue: revenueAgg[0]?.total || 0,
      },
    });
  } catch (err) {
    console.error('GetDashboard error:', err);
    res.status(500).json({ success: false, message: 'Error fetching dashboard.' });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'customer' }).select('-passwordHash').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching users.' });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (ARTISAN_ROLES.includes(user.role)) {
      await ArtisanProfile.findOneAndDelete({ userId: user._id });
      await Product.deleteMany({ artisanId: user._id });
    }
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting user.' });
  }
};

// GET /api/admin/pending-artisans (and /api/admin/artisans/pending)
const getPendingArtisans = async (req, res) => {
  try {
    const users = await User.find({ role: 'artisan_unverified' })
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    const artisans = await attachProfiles(users);
    res.json({ success: true, artisans });
  } catch (err) {
    console.error('GetPendingArtisans error:', err);
    res.status(500).json({ success: false, message: 'Error fetching pending artisans.' });
  }
};

// GET /api/admin/artisans (all artisans)
const getAllArtisans = async (req, res) => {
  try {
    const users = await User.find({ role: { $in: ARTISAN_ROLES } })
      .select('-passwordHash')
      .sort({ createdAt: -1 });
    const artisans = await attachProfiles(users);
    res.json({ success: true, artisans });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching artisans.' });
  }
};

async function applyArtisanVerification(userId, decision, adminId, rejectionReason = '') {
  const user = await User.findById(userId).select('-passwordHash');
  if (!user || !ARTISAN_ROLES.includes(user.role)) {
    return null;
  }

  const isApprove = decision === 'APPROVED';
  user.role = isApprove ? 'artisan_verified' : 'artisan_unverified';
  user.artisanStatus = isApprove ? 'approved' : 'rejected';
  await user.save();

  const profile = await ArtisanProfile.findOneAndUpdate(
    { userId: user._id },
    {
      $set: {
        verificationStatus: isApprove ? 'APPROVED' : 'REJECTED',
        status: isApprove ? 'approved' : 'rejected',
        rejectionReason: isApprove ? '' : rejectionReason || 'Craft proof or identity details could not be verified.',
        reviewedBy: adminId,
        reviewedAt: new Date(),
      },
      $setOnInsert: {
        craftSpecialisation: user.craftType || 'Traditional Crafts',
        region: user.location || 'India',
        bio: user.bio || '',
      },
    },
    { upsert: true, new: true }
  );

  return enrichArtisanRecord(user, profile);
}

// PATCH /api/admin/verify-artisan/:id
const verifyArtisan = async (req, res) => {
  try {
    const rawDecision = (req.body.verificationStatus || req.body.action || '').toString().toUpperCase();
    let decision = null;
    if (['APPROVE', 'APPROVED'].includes(rawDecision)) decision = 'APPROVED';
    if (['REJECT', 'REJECTED'].includes(rawDecision)) decision = 'REJECTED';

    if (!decision) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification decision. Use action "APPROVE" or "REJECT".',
      });
    }

    const artisan = await applyArtisanVerification(
      req.params.id,
      decision,
      req.user.id,
      req.body.rejectionReason
    );

    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    res.json({
      success: true,
      message:
        decision === 'APPROVED'
          ? `${artisan.name} has been verified and upgraded to artisan_verified!`
          : `${artisan.name}'s verification has been rejected.`,
      artisan,
    });
  } catch (err) {
    console.error('VerifyArtisan error:', err);
    res.status(500).json({ success: false, message: 'Error updating artisan verification.' });
  }
};

// PUT /api/admin/artisans/:id/approve (legacy compatibility route)
const approveArtisan = async (req, res) => {
  try {
    const artisan = await applyArtisanVerification(req.params.id, 'APPROVED', req.user.id);
    if (!artisan) return res.status(404).json({ success: false, message: 'Artisan not found.' });

    res.json({ success: true, message: `${artisan.name} has been approved!`, artisan });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error approving artisan.' });
  }
};

// PUT /api/admin/artisans/:id/reject (legacy compatibility route)
const rejectArtisan = async (req, res) => {
  try {
    const artisan = await applyArtisanVerification(
      req.params.id,
      'REJECTED',
      req.user.id,
      req.body?.rejectionReason
    );
    if (!artisan) return res.status(404).json({ success: false, message: 'Artisan not found.' });

    res.json({ success: true, message: `${artisan.name}'s application has been rejected.`, artisan });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error rejecting artisan.' });
  }
};

// GET /api/admin/products
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('artisanId', 'name location role')
      .sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching products.' });
  }
};

// DELETE /api/admin/products/:id
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deleted by admin.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting product.' });
  }
};

// GET /api/admin/orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching orders.' });
  }
};

// GET /api/admin/enquiries
const getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find()
      .populate('customerId', 'name email')
      .populate('artisanId', 'name email')
      .populate('productId', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, enquiries });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching enquiries.' });
  }
};

// DELETE /api/admin/enquiries/:id
const deleteEnquiry = async (req, res) => {
  try {
    await Enquiry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Enquiry deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting enquiry.' });
  }
};

// PUT /api/admin/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    if (!['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(orderStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid order status.' });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    ).populate('customerId', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, message: 'Order status updated.', order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating order.' });
  }
};

module.exports = {
  getDashboard,
  getAllUsers,
  deleteUser,
  getPendingArtisans,
  getAllArtisans,
  verifyArtisan,
  approveArtisan,
  rejectArtisan,
  getAllProducts,
  deleteProduct,
  getAllOrders,
  getAllEnquiries,
  deleteEnquiry,
  updateOrderStatus,
};
