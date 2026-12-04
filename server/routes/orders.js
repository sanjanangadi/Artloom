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
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/', verifyToken, requireRole('customer'), createOrder);
router.get('/my-orders', verifyToken, requireRole('customer'), getMyOrders);
router.get('/artisan-orders', verifyToken, requireRole('artisan'), getArtisanOrders);
router.put('/:id/artisan-status', verifyToken, requireRole('artisan'), updateArtisanOrderStatus);
router.get('/:id', verifyToken, requireRole('customer'), getOrderById);
router.put('/:id/cancel', verifyToken, requireRole('customer'), cancelOrder);

module.exports = router;
