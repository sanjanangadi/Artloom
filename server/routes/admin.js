const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

// All admin routes require authentication + admin role
router.use(requireAuth, requireRole('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/pending-artisans', getPendingArtisans);
router.get('/artisans', getAllArtisans);
router.get('/artisans/pending', getPendingArtisans);
router.patch('/verify-artisan/:id', verifyArtisan);
router.put('/artisans/:id/approve', approveArtisan);
router.put('/artisans/:id/reject', rejectArtisan);
router.get('/products', getAllProducts);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/enquiries', getAllEnquiries);
router.delete('/enquiries/:id', deleteEnquiry);

module.exports = router;
