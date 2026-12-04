const express = require('express');
const router = express.Router();
const {
  getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, getMyProducts
} = require('../controllers/productController');
const { verifyToken, requireRole, requireApprovedArtisan } = require('../middleware/auth');
const { uploadMultiple } = require('../middleware/upload');

// Public routes
router.get('/', getAllProducts);
router.get('/artisan/my-products', verifyToken, requireRole('artisan'), getMyProducts);
router.get('/:id', getProductById);

// Artisan routes (approved artisans only)
router.post('/', verifyToken, requireRole('artisan'), requireApprovedArtisan, uploadMultiple('images', 5), createProduct);
router.put('/:id', verifyToken, requireRole('artisan', 'admin'), uploadMultiple('images', 5), updateProduct);
router.delete('/:id', verifyToken, requireRole('artisan', 'admin'), deleteProduct);

module.exports = router;
