const express = require('express');
const router = express.Router();
const { getWishlist, toggleWishlist } = require('../controllers/wishlistController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('customer'), getWishlist);
router.post('/toggle', verifyToken, requireRole('customer'), toggleWishlist);

module.exports = router;
