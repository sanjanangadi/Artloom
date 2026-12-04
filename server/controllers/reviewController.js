// controllers/reviewController.js
// Product reviews & ratings stored in MongoDB

const Review = require('../models/Review');
const Product = require('../models/Product');

async function recalculateProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { productId: new (require('mongoose').Types.ObjectId)(productId) } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats.length ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const reviewCount = stats.length ? stats[0].count : 0;
  await Product.findByIdAndUpdate(productId, { averageRating, reviewCount });
}

// GET /api/reviews/product/:productId (public)
const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
      .populate('userId', 'name location')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    console.error('GetProductReviews error:', err);
    res.status(500).json({ success: false, message: 'Error fetching reviews.' });
  }
};

// POST /api/reviews (customer)
const createOrUpdateReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    if (!productId || !rating || !comment || comment.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Product, rating (1-5), and comment are required.' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const numRating = Math.min(5, Math.max(1, Number(rating)));

    const review = await Review.findOneAndUpdate(
      { productId, userId: req.user.id },
      { rating: numRating, comment: comment.trim() },
      { upsert: true, new: true, runValidators: true }
    ).populate('userId', 'name location');

    await recalculateProductRating(productId);

    res.status(201).json({ success: true, message: 'Review saved!', review });
  } catch (err) {
    console.error('CreateReview error:', err);
    res.status(500).json({ success: false, message: 'Error saving review.' });
  }
};

// DELETE /api/reviews/:id (owner or admin)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });

    if (req.user.role !== 'admin' && review.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this review.' });
    }

    const productId = review.productId.toString();
    await Review.findByIdAndDelete(req.params.id);
    await recalculateProductRating(productId);

    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    console.error('DeleteReview error:', err);
    res.status(500).json({ success: false, message: 'Error deleting review.' });
  }
};

module.exports = { getProductReviews, createOrUpdateReview, deleteReview };
