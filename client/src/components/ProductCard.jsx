// components/ProductCard.jsx
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, MapPin, Star, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const liked = isInWishlist(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please log in as a customer to add items to cart.');
      return;
    }
    if (user.role !== 'customer') {
      toast.error('Only customer accounts can add items to cart.');
      return;
    }
    addToCart(product, 1);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product._id);
  };

  const image = product.images?.[0] || '/images/craft-placeholder.svg';
  const artisan = product.artisanId;

  return (
    <Link to={`/products/${product._id}`} className="card group block hover:-translate-y-1.5">
      {/* Product Image */}
      <div className="relative overflow-hidden h-56 bg-slate-900/60">
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = '/images/craft-placeholder.svg';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060919]/80 via-transparent to-black/20 pointer-events-none" />

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.featured && (
            <span className="badge bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-md">
              Featured
            </span>
          )}
          {product.isDemo && (
            <span className="badge bg-slate-950/70 border border-white/15 text-slate-200 text-[10px]">
              Demo Craft
            </span>
          )}
        </div>

        {/* Category badge */}
        <span className="absolute top-3 right-3 badge bg-slate-950/70 border border-white/15 text-slate-100 text-[11px] max-w-[140px] truncate">
          {product.category}
        </span>

        {/* Action buttons */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <button
            onClick={handleToggleWishlist}
            title={liked ? 'Remove from Wishlist' : 'Save to Wishlist'}
            className={`p-2.5 rounded-full shadow-lg backdrop-blur-md border transition-all duration-200 ${
              liked
                ? 'bg-rose-500 border-rose-400 text-white'
                : 'bg-slate-950/70 border-white/20 text-slate-100 hover:bg-rose-500/80 hover:border-rose-400'
            }`}
          >
            <Heart size={16} className={liked ? 'fill-white' : ''} />
          </button>

          {(!user || user.role === 'customer') && product.stock > 0 && (
            <button
              onClick={handleAddToCart}
              className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white p-2.5 rounded-full shadow-lg hover:brightness-110 transition-all"
              title="Add to Cart"
            >
              <ShoppingCart size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="font-display font-semibold text-white text-base leading-tight mb-1.5 line-clamp-2 group-hover:text-amber-300 transition-colors">
          {product.name}
        </h3>

        {artisan && (
          <p className="text-sm text-slate-400 mb-1.5 flex items-center gap-1.5">
            <span className="truncate">
              by <span className="font-medium text-slate-200">{artisan.name}</span>
            </span>
            {artisan.role === 'artisan_verified' && (
              <ShieldCheck
                size={14}
                className="text-emerald-400 flex-shrink-0"
                title="Verified Local Artisan"
              />
            )}
          </p>
        )}

        <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
          <span className="flex items-center gap-1 truncate">
            <MapPin size={12} className="text-orange-400 flex-shrink-0" />
            <span className="truncate">{product.location || artisan?.location}</span>
          </span>
          {product.averageRating > 0 && (
            <span className="flex items-center gap-1 text-amber-300 font-semibold flex-shrink-0 ml-2">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {product.averageRating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.08]">
          <span className="text-lg font-bold accent-gradient-text">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </span>
          {product.stock <= 5 && product.stock > 0 && (
            <span className="text-xs text-amber-300 font-medium">Only {product.stock} left</span>
          )}
          {product.stock === 0 && (
            <span className="text-xs text-rose-400 font-medium">Out of stock</span>
          )}
        </div>
      </div>
    </Link>
  );
}
