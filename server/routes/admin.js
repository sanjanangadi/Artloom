const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/auth');

// All admin routes require authentication + admin role
router.use(verifyToken, requireRole('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/artisans', getAllArtisans);
router.get('/artisans/pending', getPendingArtisans);
router.put('/artisans/:id/approve', approveArtisan);
router.put('/artisans/:id/reject', rejectArtisan);
router.get('/products', getAllProducts);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/enquiries', getAllEnquiries);
router.delete('/enquiries/:id', deleteEnquiry);

module.exports = router;
