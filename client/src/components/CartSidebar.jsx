// components/CartSidebar.jsx
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartSidebar() {
  const { cartItems, cartTotal, cartCount, cartOpen, closeCart, removeFromCart, updateQuantity } = useCart();

  if (!cartOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm z-40"
        onClick={closeCart}
      />

      {/* Glass Sidebar */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0a1026]/95 backdrop-blur-2xl border-l border-white/[0.12] z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.1]">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag size={22} className="text-orange-400" />
            Your Cart ({cartCount})
          </h2>
          <button
            onClick={closeCart}
            className="p-2 text-slate-300 hover:text-white hover:bg-white/[0.08] rounded-full transition-colors"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 py-20">
              <ShoppingBag size={48} className="mb-4 opacity-30 text-amber-300" />
              <p className="font-medium text-lg text-slate-200">Your cart is empty</p>
              <p className="text-sm mt-1">Discover handcrafted treasures</p>
              <button onClick={closeCart} className="mt-5 btn-primary text-sm">
                Explore Crafts
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item._id}
                className="flex gap-3 p-3 bg-white/[0.06] border border-white/[0.1] rounded-xl backdrop-blur-md"
              >
                <img
                  src={item.images?.[0] || '/images/craft-placeholder.svg'}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg flex-shrink-0 border border-white/10"
                  onError={(e) => {
                    e.target.src = '/images/craft-placeholder.svg';
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm line-clamp-2">{item.name}</p>
                  <p className="accent-gradient-text font-bold mt-1">
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="w-7 h-7 bg-white/[0.08] border border-white/15 text-white rounded-full flex items-center justify-center hover:bg-orange-500 transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="font-bold text-sm w-6 text-center text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="w-7 h-7 bg-white/[0.08] border border-white/15 text-white rounded-full flex items-center justify-center hover:bg-orange-500 transition-colors"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="ml-auto text-rose-400 hover:text-rose-300 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer - Total & Checkout */}
        {cartItems.length > 0 && (
          <div className="border-t border-white/[0.1] px-6 py-5 bg-white/[0.03]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-300 font-medium">Total</span>
              <span className="text-2xl font-bold accent-gradient-text">
                ₹{cartTotal.toLocaleString('en-IN')}
              </span>
            </div>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="btn-primary w-full text-center block"
            >
              Proceed to Checkout
            </Link>
            <p className="text-xs text-slate-400 text-center mt-2">
              🔒 Demo checkout – no real payment
            </p>
          </div>
        )}
      </div>
    </>
  );
}
