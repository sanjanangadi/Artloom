// controllers/wishlistController.js
// Add/remove products from customer wishlist

const Wishlist = require('../models/Wishlist');

// GET /api/wishlist  (customer only)
const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user.id })
      .populate('productIds', 'name images price location category artisanId');

    if (wishlist) {
      await Wishlist.populate(wishlist, { path: 'productIds.artisanId', select: 'name location' });
    }

    res.json({ success: true, wishlist: wishlist || { productIds: [] } });
  } catch (err) {
    console.error('GetWishlist error:', err);
    res.status(500).json({ success: false, message: 'Error fetching wishlist.' });
  }
};

// POST /api/wishlist/toggle  (customer only)
// Adds productId if not present, removes if already present
const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required.' });
    }

    let wishlist = await Wishlist.findOne({ userId: req.user.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user.id, productIds: [productId] });
      return res.json({ success: true, action: 'added', message: 'Added to wishlist!' });
    }

    const index = wishlist.productIds.indexOf(productId);
    if (index === -1) {
      wishlist.productIds.push(productId);
      await wishlist.save();
      return res.json({ success: true, action: 'added', message: 'Added to wishlist!' });
    } else {
      wishlist.productIds.splice(index, 1);
      await wishlist.save();
      return res.json({ success: true, action: 'removed', message: 'Removed from wishlist.' });
    }
  } catch (err) {
    console.error('ToggleWishlist error:', err);
    res.status(500).json({ success: false, message: 'Error updating wishlist.' });
  }
};

module.exports = { getWishlist, toggleWishlist };
