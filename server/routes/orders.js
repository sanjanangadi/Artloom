const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getArtisanOrders,
  updateArtisanOrderStatus,
  getOrderById,
  cancelOrder,
} = require('../controllers/orderController');
const { requireAuth, requireRole, requireVerifiedArtisan } = require('../middleware/auth');

router.post('/', requireAuth, requireRole('customer'), createOrder);
router.get('/my-orders', requireAuth, requireRole('customer'), getMyOrders);
router.get('/artisan-orders', requireAuth, requireRole('artisan_verified', 'artisan_unverified'), getArtisanOrders);
router.put('/:id/artisan-status', requireAuth, requireVerifiedArtisan, updateArtisanOrderStatus);
router.get('/:id', requireAuth, requireRole('customer'), getOrderById);
router.put('/:id/cancel', requireAuth, requireRole('customer'), cancelOrder);

module.exports = router;
