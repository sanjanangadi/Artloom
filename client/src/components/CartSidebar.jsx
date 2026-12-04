// components/CartSidebar.jsx
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CartSidebar() {
  const { cartItems, cartTotal, cartCount, cartOpen, closeCart, removeFromCart, updateQuantity } = useCart();
  const { user } = useAuth();

  if (!cartOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={closeCart}
      />

      {/* Sidebar */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-beige">
          <h2 className="font-display text-xl font-bold text-forest flex items-center gap-2">
            <ShoppingBag size={22} className="text-terracotta" />
            Your Cart ({cartCount})
          </h2>
          <button onClick={closeCart} className="p-2 hover:bg-beige rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-20">
              <ShoppingBag size={48} className="mb-4 opacity-30" />
              <p className="font-medium text-lg">Your cart is empty</p>
              <p className="text-sm mt-1">Discover handcrafted treasures</p>
              <button onClick={closeCart} className="mt-4 btn-primary text-sm">
                Explore Crafts
              </button>
            </div>
          ) : (
            cartItems.map(item => (
              <div key={item._id} className="flex gap-3 p-3 bg-beige/40 rounded-xl">
                <img
                  src={item.images?.[0] || '/images/craft-placeholder.svg'}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                  onError={e => { e.target.src = '/images/craft-placeholder.svg'; }}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-forest text-sm line-clamp-2">{item.name}</p>
                  <p className="text-terracotta font-bold mt-1">₹{item.price.toLocaleString('en-IN')}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="w-7 h-7 bg-white rounded-full flex items-center justify-center hover:bg-terracotta hover:text-white transition-colors shadow-sm"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="font-bold text-sm w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="w-7 h-7 bg-white rounded-full flex items-center justify-center hover:bg-terracotta hover:text-white transition-colors shadow-sm"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="ml-auto text-red-400 hover:text-red-600 transition-colors"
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
          <div className="border-t border-beige px-6 py-5">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600 font-medium">Total</span>
              <span className="text-2xl font-bold text-forest">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="btn-primary w-full text-center block"
            >
              Proceed to Checkout
            </Link>
            <p className="text-xs text-gray-400 text-center mt-2">🔒 Demo checkout – no real payment</p>
          </div>
        )}
      </div>
    </>
  );
}
