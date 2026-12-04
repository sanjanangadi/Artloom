// pages/ProductDetailPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, MapPin, Send, ArrowLeft, Star, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  const [enquiry, setEnquiry] = useState({ message: '', contactName: '', contactEmail: '', contactPhone: '' });
  const [sending, setSending] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProductAndReviews = useCallback(async () => {
    try {
      const [prodRes, revRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/reviews/product/${id}`).catch(() => ({ data: { reviews: [] } })),
      ]);
      setProduct(prodRes.data.product);
      setReviews(revRes.data.reviews || []);
    } catch {
      toast.error('Product not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProductAndReviews();
  }, [loadProductAndReviews]);

  useEffect(() => {
    if (user) {
      setEnquiry((prev) => ({
        ...prev,
        contactName: prev.contactName || user.name || '',
        contactEmail: prev.contactEmail || user.email || '',
        contactPhone: prev.contactPhone || user.phone || '',
      }));
    }
  }, [user]);

  const handleAddToCart = () => {
    if (!user) return toast.error('Please log in as a customer to add items to cart.');
    if (user.role !== 'customer') return toast.error('Only customer accounts can add to cart.');
    addToCart(product, qty);
  };

  const handleEnquiry = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please log in to send an enquiry.');
    if (!enquiry.message.trim() || enquiry.message.trim().length < 5) {
      return toast.error('Please enter at least 5 characters in your message.');
    }
    setSending(true);
    try {
      await api.post('/enquiries', { productId: id, ...enquiry });
      toast.success('Enquiry sent! The artisan will contact you.');
      setEnquiry((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send enquiry.');
    } finally {
      setSending(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim() || reviewForm.comment.trim().length < 3) {
      return toast.error('Please write a short review comment.');
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      toast.success('Thank you for your review!');
      setReviewForm({ rating: 5, comment: '' });
      loadProductAndReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Review removed.');
      loadProductAndReviews();
    } catch {
      toast.error('Could not delete review.');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!product) {
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">😔</p>
        <p className="text-lg text-gray-500">Product not found</p>
        <Link to="/explore" className="btn-primary mt-4 inline-block">
          Browse Crafts
        </Link>
      </div>
    );
  }

  const artisan = product.artisanId;
  const image = product.images?.[0] || '/images/craft-placeholder.svg';
  const liked = isInWishlist(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/explore" className="text-sm text-gray-500 hover:text-terracotta flex items-center gap-1 mb-6">
        <ArrowLeft size={16} /> Back to Crafts
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden shadow-lg bg-beige/20">
          <img
            src={image}
            alt={product.name}
            className="w-full h-96 md:h-[500px] object-cover"
            onError={(e) => {
              e.target.src = '/images/craft-placeholder.svg';
            }}
          />
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="badge bg-terracotta/10 text-terracotta">{product.category}</span>
            {product.isDemo && (
              <span className="badge bg-forest/10 text-forest">Demonstration Data</span>
            )}
          </div>

          <h1 className="text-3xl font-display font-bold text-forest mb-2">{product.name}</h1>

          {artisan && (
            <Link to={`/artisans/${artisan._id}`} className="text-sm text-gray-500 hover:text-terracotta mb-1 block">
              Crafted by <span className="font-semibold text-forest">{artisan.name}</span>
            </Link>
          )}

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
            <span className="flex items-center gap-1">
              <MapPin size={14} className="text-terracotta" /> {product.location || artisan?.location}
            </span>
            {product.reviewCount > 0 && (
              <span className="flex items-center gap-1 text-gold-dark font-semibold">
                <Star size={14} className="fill-gold text-gold" />
                {product.averageRating?.toFixed(1)} ({product.reviewCount} review{product.reviewCount !== 1 ? 's' : ''})
              </span>
            )}
          </div>

          <p className="text-3xl font-bold text-terracotta mb-6">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </p>

          <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

          <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
            <span>
              Availability:{' '}
              <strong className={product.stock > 5 ? 'text-green-600' : product.stock > 0 ? 'text-orange-500' : 'text-red-500'}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </strong>
            </span>
          </div>

          {/* Cart & Wishlist Actions */}
          <div className="flex flex-wrap items-center gap-4 mb-8">
            {(!user || user.role === 'customer') && product.stock > 0 && (
              <>
                <div className="flex items-center border border-beige-dark rounded-full overflow-hidden bg-white">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="px-4 py-2 hover:bg-beige text-lg font-bold"
                  >
                    −
                  </button>
                  <span className="px-4 py-2 font-bold">{qty}</span>
                  <button
                    onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="px-4 py-2 hover:bg-beige text-lg font-bold"
                  >
                    +
                  </button>
                </div>
                <button onClick={handleAddToCart} className="btn-primary flex items-center gap-2">
                  <ShoppingCart size={18} /> Add to Cart
                </button>
              </>
            )}

            <button
              onClick={() => toggleWishlist(product._id)}
              className={`btn-secondary flex items-center gap-2 ${
                liked ? 'bg-red-50 border-red-400 text-red-600 hover:bg-red-100 hover:text-red-700' : ''
              }`}
            >
              <Heart size={18} className={liked ? 'fill-red-500 text-red-500' : ''} />
              {liked ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          {/* Artisan Card */}
          {artisan && (
            <div className="bg-beige/50 rounded-2xl p-5">
              <h3 className="font-display font-bold text-forest mb-3">About the Artisan</h3>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-terracotta flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {artisan.name?.charAt(0)}
                </div>
                <div>
                  <Link to={`/artisans/${artisan._id}`} className="font-semibold text-forest hover:text-terracotta">
                    {artisan.name}
                  </Link>
                  <p className="text-sm text-terracotta">{artisan.craftType}</p>
                  <p className="text-xs text-gray-500">📍 {artisan.location}</p>
                  {artisan.bio && <p className="text-sm text-gray-600 mt-2 line-clamp-3">{artisan.bio}</p>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews & Enquiry Grid */}
      <div className="grid lg:grid-cols-2 gap-8 mt-14">
        {/* Customer Reviews */}
        <div className="card p-8">
          <h2 className="font-display text-2xl font-bold text-forest mb-4 flex items-center gap-2">
            <Star size={22} className="text-gold fill-gold" /> Customer Reviews ({reviews.length})
          </h2>

          {user?.role === 'customer' && (
            <form onSubmit={handleReviewSubmit} className="bg-beige/40 rounded-xl p-4 mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-forest">Your Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm((prev) => ({ ...prev, rating: star }))}
                      className="p-0.5"
                    >
                      <Star
                        size={20}
                        className={star <= reviewForm.rating ? 'fill-gold text-gold' : 'text-gray-300'}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={2}
                placeholder="Share your thoughts about this craft..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                className="input-field"
                required
              />
              <button type="submit" disabled={submittingReview} className="btn-primary text-sm py-2 px-5">
                {submittingReview ? 'Saving...' : 'Post Review'}
              </button>
            </form>
          )}

          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400">No reviews yet. Be the first to review this craft!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="border-b border-beige pb-4 last:border-none">
                  <div className="flex justify-between items-center mb-1">
                    <div>
                      <p className="font-semibold text-forest text-sm">{rev.userId?.name || 'Customer'}</p>
                      <div className="flex items-center gap-1 text-gold">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} size={13} fill="currentColor" />
                        ))}
                      </div>
                    </div>
                    {(user?.role === 'admin' || user?.id === rev.userId?._id) && (
                      <button
                        onClick={() => handleDeleteReview(rev._id)}
                        className="text-gray-400 hover:text-red-500 p-1"
                        title="Delete review"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Contact Artisan Enquiry Form */}
        <div className="card p-8">
          <h2 className="font-display text-2xl font-bold text-forest mb-2 flex items-center gap-2">
            <Send size={22} className="text-terracotta" /> Enquire About This Craft
          </h2>
          <p className="text-sm text-gray-500 mb-5">
            Ask the artisan about custom sizes, bulk orders, or crafting techniques.
          </p>

          {user ? (
            <form onSubmit={handleEnquiry} className="space-y-4">
              <input
                type="text"
                placeholder="Your Name"
                value={enquiry.contactName}
                onChange={(e) => setEnquiry({ ...enquiry, contactName: e.target.value })}
                className="input-field"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  placeholder="Email"
                  value={enquiry.contactEmail}
                  onChange={(e) => setEnquiry({ ...enquiry, contactEmail: e.target.value })}
                  className="input-field"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={enquiry.contactPhone}
                  onChange={(e) => setEnquiry({ ...enquiry, contactPhone: e.target.value })}
                  className="input-field"
                />
              </div>
              <textarea
                placeholder="Your message to the artisan..."
                rows={4}
                value={enquiry.message}
                onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                className="input-field"
                required
              />
              <button type="submit" disabled={sending} className="btn-primary w-full">
                {sending ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          ) : (
            <div className="bg-beige/40 rounded-xl p-6 text-center">
              <p className="text-sm text-gray-600 mb-4">Please log in to send a direct enquiry to the artisan.</p>
              <Link to="/login" className="btn-primary inline-block text-sm">
                Log In to Enquire
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
