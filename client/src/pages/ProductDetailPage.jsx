// pages/ProductDetailPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, MapPin, Send, ArrowLeft, Star, Trash2 } from 'lucide-react';
import api from '../services/api';
import VerifiedArtisanBadge from '../components/VerifiedArtisanBadge';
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
        <p className="text-lg text-slate-300">Product not found</p>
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-up">
      <Link to="/explore" className="text-sm text-slate-400 hover:text-amber-300 inline-flex items-center gap-1.5 mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Crafts
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="glass p-2.5 rounded-3xl">
          <div className="rounded-2xl overflow-hidden bg-slate-900/60">
            <img
              src={image}
              alt={product.name}
              className="w-full h-96 md:h-[500px] object-cover"
              onError={(e) => {
                e.target.src = '/images/craft-placeholder.svg';
              }}
            />
          </div>
        </div>

        {/* Details */}
        <div className="glass p-7 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="badge bg-orange-500/20 border border-orange-400/35 text-amber-200">{product.category}</span>
              {product.isDemo && (
                <span className="badge bg-white/[0.08] border border-white/15 text-slate-200">Demonstration Data</span>
              )}
            </div>

            <h1 className="text-3xl font-display font-bold text-white mb-2">{product.name}</h1>

            {artisan && (
              <Link to={`/artisans/${artisan._id}`} className="text-sm text-slate-400 hover:text-amber-300 mb-1 block">
                Crafted by <span className="font-semibold text-slate-100">{artisan.name}</span>
              </Link>
            )}

            <div className="flex items-center gap-4 text-sm text-slate-400 mb-5">
              <span className="flex items-center gap-1">
                <MapPin size={14} className="text-orange-400" /> {product.location || artisan?.location}
              </span>
              {product.reviewCount > 0 && (
                <span className="flex items-center gap-1 text-amber-300 font-semibold">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {product.averageRating?.toFixed(1)} ({product.reviewCount} review{product.reviewCount !== 1 ? 's' : ''})
                </span>
              )}
            </div>

            <p className="text-3xl font-bold accent-gradient-text mb-6">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </p>

            <p className="text-slate-300 leading-relaxed mb-6">{product.description}</p>

            <div className="flex items-center gap-2 mb-6 text-sm text-slate-400">
              <span>
                Availability:{' '}
                <strong
                  className={
                    product.stock > 5 ? 'text-emerald-400' : product.stock > 0 ? 'text-amber-300' : 'text-rose-400'
                  }
                >
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </strong>
              </span>
            </div>

            {/* Cart & Wishlist Actions */}
            <div className="flex flex-wrap items-center gap-4 mb-8">
              {(!user || user.role === 'customer') && product.stock > 0 && (
                <>
                  <div className="flex items-center bg-white/[0.06] border border-white/15 rounded-full overflow-hidden">
                    <button
                      onClick={() => setQty(Math.max(1, qty - 1))}
                      className="px-4 py-2 text-white hover:bg-white/[0.1] text-lg font-bold"
                    >
                      −
                    </button>
                    <span className="px-4 py-2 font-bold text-white">{qty}</span>
                    <button
                      onClick={() => setQty(Math.min(product.stock, qty + 1))}
                      className="px-4 py-2 text-white hover:bg-white/[0.1] text-lg font-bold"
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
                  liked ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 hover:bg-rose-500/30' : ''
                }`}
              >
                <Heart size={18} className={liked ? 'fill-rose-400 text-rose-400' : ''} />
                {liked ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
          </div>

          {/* Artisan Card */}
          {artisan && (
            <div className="bg-white/[0.05] border border-white/[0.1] rounded-2xl p-5">
              <h3 className="font-display font-bold text-white mb-3">About the Artisan</h3>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-rose-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow">
                  {artisan.name?.charAt(0)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/artisans/${artisan._id}`} className="font-semibold text-white hover:text-amber-300">
                      {artisan.name}
                    </Link>
                    {artisan.role === 'artisan_verified' && <VerifiedArtisanBadge />}
                  </div>
                  <p className="text-sm text-orange-300">{artisan.craftType}</p>
                  <p className="text-xs text-slate-400">📍 {artisan.location}</p>
                  {artisan.bio && <p className="text-sm text-slate-300 mt-2 line-clamp-3">{artisan.bio}</p>}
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
          <h2 className="font-display text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Star size={22} className="text-amber-400 fill-amber-400" /> Customer Reviews ({reviews.length})
          </h2>

          {user?.role === 'customer' && (
            <form onSubmit={handleReviewSubmit} className="bg-white/[0.04] border border-white/10 rounded-xl p-4 mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-200">Your Rating</label>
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
                        className={star <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}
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
              <p className="text-sm text-slate-400">No reviews yet. Be the first to review this craft!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="border-b border-white/[0.08] pb-4 last:border-none">
                  <div className="flex justify-between items-center mb-1">
                    <div>
                      <p className="font-semibold text-white text-sm">{rev.userId?.name || 'Customer'}</p>
                      <div className="flex items-center gap-1 text-amber-400 mt-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} size={13} fill="currentColor" />
                        ))}
                      </div>
                    </div>
                    {(user?.role === 'admin' || user?.id === rev.userId?._id) && (
                      <button
                        onClick={() => handleDeleteReview(rev._id)}
                        className="text-slate-400 hover:text-rose-400 p-1"
                        title="Delete review"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-300 mt-1">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Contact Artisan Enquiry Form */}
        <div className="card p-8">
          <h2 className="font-display text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Send size={22} className="text-orange-400" /> Enquire About This Craft
          </h2>
          <p className="text-sm text-slate-400 mb-5">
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
            <div className="bg-white/[0.04] border border-white/10 rounded-xl p-6 text-center">
              <p className="text-sm text-slate-300 mb-4">Please log in to send a direct enquiry to the artisan.</p>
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
