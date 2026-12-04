const express = require('express');
const router = express.Router();
const { getProductReviews, createOrUpdateReview, deleteReview } = require('../controllers/reviewController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/product/:productId', getProductReviews);
router.post('/', verifyToken, requireRole('customer'), createOrUpdateReview);
router.delete('/:id', verifyToken, deleteReview);

module.exports = router;
