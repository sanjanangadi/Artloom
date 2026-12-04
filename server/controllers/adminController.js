// controllers/adminController.js
// Admin dashboard - manage users, artisans, products, categories, orders, enquiries, contacts

const User = require('../models/User');
const Artisan = require('../models/Artisan');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Enquiry = require('../models/Enquiry');
const ContactMessage = require('../models/ContactMessage');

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
      User.countDocuments({ role: 'artisan', artisanStatus: 'approved' }),
      User.countDocuments({ role: 'artisan', artisanStatus: 'pending' }),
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
    if (user.role === 'artisan') {
      await Artisan.findOneAndDelete({ userId: user._id });
      await Product.deleteMany({ artisanId: user._id });
    }
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting user.' });
  }
};

// GET /api/admin/artisans/pending
const getPendingArtisans = async (req, res) => {
  try {
    const artisans = await User.find({ role: 'artisan', artisanStatus: 'pending' })
      .select('-passwordHash')
      .sort({ createdAt: -1 });
    res.json({ success: true, artisans });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching pending artisans.' });
  }
};

// GET /api/admin/artisans (all artisans)
const getAllArtisans = async (req, res) => {
  try {
    const artisans = await User.find({ role: 'artisan' }).select('-passwordHash').sort({ createdAt: -1 });
    res.json({ success: true, artisans });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching artisans.' });
  }
};

// PUT /api/admin/artisans/:id/approve
const approveArtisan = async (req, res) => {
  try {
    const artisan = await User.findByIdAndUpdate(
      req.params.id,
      { artisanStatus: 'approved' },
      { new: true }
    ).select('-passwordHash');

    if (!artisan) return res.status(404).json({ success: false, message: 'Artisan not found.' });

    await Artisan.findOneAndUpdate({ userId: artisan._id }, { status: 'approved' });

    res.json({ success: true, message: `${artisan.name} has been approved!`, artisan });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error approving artisan.' });
  }
};

// PUT /api/admin/artisans/:id/reject
const rejectArtisan = async (req, res) => {
  try {
    const artisan = await User.findByIdAndUpdate(
      req.params.id,
      { artisanStatus: 'rejected' },
      { new: true }
    ).select('-passwordHash');

    if (!artisan) return res.status(404).json({ success: false, message: 'Artisan not found.' });

    await Artisan.findOneAndUpdate({ userId: artisan._id }, { status: 'rejected' });

    res.json({ success: true, message: `${artisan.name}'s application has been rejected.`, artisan });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error rejecting artisan.' });
  }
};

// GET /api/admin/products
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('artisanId', 'name location')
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
  approveArtisan,
  rejectArtisan,
  getAllProducts,
  deleteProduct,
  getAllOrders,
  getAllEnquiries,
  deleteEnquiry,
  updateOrderStatus,
};
