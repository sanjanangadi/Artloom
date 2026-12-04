// pages/CheckoutPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { cartItems, cartTotal, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return toast.error('Your cart is empty.');
    if (!address.fullName || !address.phone || !address.street || !address.city || !address.state || !address.pincode) {
      return toast.error('Please complete all shipping address fields.');
    }
    setLoading(true);
    try {
      const items = cartItems.map((i) => ({ productId: i._id, quantity: i.quantity }));
      await api.post('/orders', {
        items,
        shippingAddress: address,
        paymentMode: 'Demo Checkout (Academic Demonstration - No Real Payment)',
      });
      await fetchCart();
      toast.success('Order placed successfully! (Demo Checkout)');
      navigate('/dashboard/customer');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="section-title flex items-center gap-2">
        <CreditCard size={28} className="text-terracotta" /> Demo Checkout
      </h1>
      <p className="text-xs text-orange-700 bg-orange-50 border border-orange-200 p-3 rounded-xl mb-8 inline-block">
        🔒 Safe Academic Demo Checkout: No real payment details or card numbers are collected.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Shipping Address */}
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold text-forest mb-4 flex items-center gap-2">
            <Truck size={20} className="text-terracotta" /> Delivery Details
          </h2>
          <form onSubmit={handleOrder} className="space-y-4">
            <input
              type="text"
              placeholder="Recipient Full Name *"
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="tel"
              placeholder="Phone Number *"
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              className="input-field"
              required
            />
            <input
              type="text"
              placeholder="Street / House Address *"
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
              className="input-field"
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="City *"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="input-field"
                required
              />
              <input
                type="text"
                placeholder="State *"
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                className="input-field"
                required
              />
            </div>
            <input
              type="text"
              placeholder="PIN Code *"
              value={address.pincode}
              onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
              className="input-field"
              required
            />
            <button type="submit" disabled={loading || cartItems.length === 0} className="btn-primary w-full mt-4">
              {loading ? 'Placing Demo Order...' : `Confirm Demo Order (₹${cartTotal.toLocaleString('en-IN')})`}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold text-forest mb-4">Order Summary</h2>
          {cartItems.length === 0 ? (
            <p className="text-sm text-gray-400 py-8 text-center">Your cart is currently empty.</p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item._id} className="flex gap-3 p-2 bg-beige/40 rounded-lg">
                  <img
                    src={item.images?.[0] || '/images/craft-placeholder.svg'}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover"
                    onError={(e) => {
                      e.target.src = '/images/craft-placeholder.svg';
                    }}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-forest line-clamp-1">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-terracotta whitespace-nowrap">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-beige mt-4 pt-4 flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-terracotta">₹{cartTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
