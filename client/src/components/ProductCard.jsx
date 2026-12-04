// components/ProductCard.jsx
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, MapPin, Star } from 'lucide-react';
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
    <Link to={`/products/${product._id}`} className="card group block">
      {/* Product Image */}
      <div className="relative overflow-hidden h-56 bg-beige/30">
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = '/images/craft-placeholder.svg';
          }}
        />

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.featured && (
            <span className="badge bg-gold text-white shadow-sm">Featured</span>
          )}
          {product.isDemo && (
            <span className="badge bg-forest/85 text-white text-[10px]">Demo Craft</span>
          )}
        </div>

        {/* Category badge */}
        <span className="absolute top-3 right-3 badge bg-white/95 text-forest text-[11px] shadow-sm max-w-[140px] truncate">
          {product.category}
        </span>

        {/* Action buttons */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <button
            onClick={handleToggleWishlist}
            title={liked ? 'Remove from Wishlist' : 'Save to Wishlist'}
            className={`p-2.5 rounded-full shadow-lg transition-all duration-200 ${
              liked
                ? 'bg-red-500 text-white'
                : 'bg-white/95 text-forest hover:bg-red-50 hover:text-red-500'
            }`}
          >
            <Heart size={16} className={liked ? 'fill-white' : ''} />
          </button>

          {(!user || user.role === 'customer') && product.stock > 0 && (
            <button
              onClick={handleAddToCart}
              className="bg-terracotta text-white p-2.5 rounded-full shadow-lg hover:bg-terracotta-dark transition-colors"
              title="Add to Cart"
            >
              <ShoppingCart size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="font-display font-semibold text-forest text-base leading-tight mb-1 line-clamp-2 group-hover:text-terracotta transition-colors">
          {product.name}
        </h3>

        {artisan && (
          <p className="text-sm text-gray-500 mb-1">
            by <span className="font-medium text-forest/80">{artisan.name}</span>
          </p>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
          <span className="flex items-center gap-1 truncate">
            <MapPin size={12} className="text-terracotta flex-shrink-0" />
            <span className="truncate">{product.location || artisan?.location}</span>
          </span>
          {product.averageRating > 0 && (
            <span className="flex items-center gap-1 text-gold-dark font-semibold flex-shrink-0 ml-2">
              <Star size={12} className="fill-gold text-gold" />
              {product.averageRating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-terracotta">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </span>
          {product.stock <= 5 && product.stock > 0 && (
            <span className="text-xs text-orange-600 font-medium">Only {product.stock} left</span>
          )}
          {product.stock === 0 && (
            <span className="text-xs text-red-500 font-medium">Out of stock</span>
          )}
        </div>
      </div>
    </Link>
  );
}
