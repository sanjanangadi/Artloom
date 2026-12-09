const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
} = require('../controllers/productController');
const { ARTISAN_ROLES, requireAuth, requireRole, requireVerifiedArtisan } = require('../middleware/auth');
const { uploadMultiple } = require('../middleware/upload');

// Public routes
router.get('/', getAllProducts);
router.get('/artisan/my-products', requireAuth, requireRole(...ARTISAN_ROLES), getMyProducts);
router.get('/:id', getProductById);

// Verified artisan routes (artisan_unverified gets 403 Forbidden)
router.post('/', requireAuth, requireVerifiedArtisan, uploadMultiple('images', 5), createProduct);
router.put('/:id', requireAuth, requireRole('artisan_verified', 'admin'), uploadMultiple('images', 5), updateProduct);
router.delete('/:id', requireAuth, requireRole('artisan_verified', 'admin'), deleteProduct);

module.exports = router;
