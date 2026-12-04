// pages/CustomerDashboard.jsx
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShoppingBag, Heart, MessageSquare, User, ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function CustomerDashboard() {
  const { user, updateUser } = useAuth();
  const { cartItems, cartTotal, updateQuantity, removeFromCart, addToCart } = useCart();
  const { wishlistItems, toggleWishlist } = useWishlist();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get('tab') || 'orders');
  const [orders, setOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', location: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const queryTab = searchParams.get('tab');
    if (queryTab) setTab(queryTab);
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        location: user.location || '',
      });
    }
  }, [user]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/orders/my-orders').catch(() => ({ data: { orders: [] } })),
      api.get('/enquiries/my-enquiries').catch(() => ({ data: { enquiries: [] } })),
    ])
      .then(([o, e]) => {
        setOrders(o.data.orders || []);
        setEnquiries(e.data.enquiries || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const cancelOrder = async (id) => {
    try {
      await api.put(`/orders/${id}/cancel`);
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, orderStatus: 'cancelled' } : o)));
      toast.success('Order cancelled.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel.');
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', profileForm);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const tabs = [
    { id: 'orders', label: `Orders (${orders.length})`, icon: <ShoppingBag size={16} /> },
    { id: 'cart', label: `Cart (${cartItems.length})`, icon: <ShoppingCart size={16} /> },
    { id: 'wishlist', label: `Wishlist (${wishlistItems.length})`, icon: <Heart size={16} /> },
    { id: 'enquiries', label: 'Enquiries', icon: <MessageSquare size={16} /> },
    { id: 'profile', label: 'Profile', icon: <User size={16} /> },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="section-title">Customer Dashboard</h1>
      <p className="text-gray-500 mb-8">Welcome, {user?.name} 👋</p>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              tab === t.id ? 'bg-terracotta text-white shadow' : 'bg-beige text-forest hover:bg-beige-dark'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center py-10 text-gray-400">Loading your dashboard...</p>
      ) : (
        <>
          {/* Orders */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="mb-4">You have not placed any orders yet.</p>
                  <Link to="/explore" className="btn-primary text-sm inline-block">
                    Explore Crafts
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="card p-5">
                    <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                      <div>
                        <p className="text-xs font-bold text-forest">
                          Order #{order._id.slice(-8).toUpperCase()}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`badge capitalize ${
                            order.orderStatus === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : order.orderStatus === 'cancelled'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                        <span className="font-bold text-terracotta">
                          ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-beige pt-3">
                      {order.items?.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <img
                            src={item.image || item.productImage || '/images/craft-placeholder.svg'}
                            alt={item.name || 'Craft'}
                            className="w-10 h-10 rounded object-cover"
                            onError={(e) => {
                              e.target.src = '/images/craft-placeholder.svg';
                            }}
                          />
                          <span className="flex-1 truncate font-medium text-forest">
                            {item.name || item.productName}
                          </span>
                          <span className="text-gray-500">×{item.quantity}</span>
                          <span className="font-semibold">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.shippingAddress && (
                      <p className="text-xs text-gray-400 mt-3">
                        Ship to: {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                        {order.shippingAddress.state} – {order.shippingAddress.pincode}
                      </p>
                    )}

                    {order.orderStatus === 'pending' && (
                      <button
                        onClick={() => cancelOrder(order._id)}
                        className="text-sm text-red-500 mt-3 font-semibold hover:underline"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Cart Tab */}
          {tab === 'cart' && (
            <div className="card p-6">
              {cartItems.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <p className="mb-4">Your shopping cart is empty.</p>
                  <Link to="/explore" className="btn-primary text-sm inline-block">
                    Browse Crafts
                  </Link>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div key={item._id} className="flex flex-wrap items-center gap-4 p-3 bg-beige/40 rounded-xl">
                        <img
                          src={item.images?.[0] || '/images/craft-placeholder.svg'}
                          alt={item.name}
                          className="w-16 h-16 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.src = '/images/craft-placeholder.svg';
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <Link to={`/products/${item._id}`} className="font-semibold text-forest hover:text-terracotta">
                            {item.name}
                          </Link>
                          <p className="text-sm text-terracotta font-bold">
                            ₹{Number(item.price).toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm hover:bg-terracotta hover:text-white"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="font-bold w-6 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm hover:bg-terracotta hover:text-white"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="text-red-500 hover:text-red-700 p-2"
                          title="Remove"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-beige mt-6 pt-4 flex flex-wrap justify-between items-center gap-4">
                    <p className="text-xl font-bold text-forest">
                      Total: <span className="text-terracotta">₹{cartTotal.toLocaleString('en-IN')}</span>
                    </p>
                    <Link to="/checkout" className="btn-primary">
                      Proceed to Demo Checkout
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Wishlist */}
          {tab === 'wishlist' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {wishlistItems.length === 0 ? (
                <p className="text-gray-400 col-span-full text-center py-10">Your wishlist is empty.</p>
              ) : (
                wishlistItems.map((p) => (
                  <div key={p._id} className="card p-4 flex flex-col justify-between gap-4">
                    <Link to={`/products/${p._id}`} className="flex gap-3 items-center">
                      <img
                        src={p.images?.[0] || '/images/craft-placeholder.svg'}
                        alt={p.name}
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        onError={(e) => {
                          e.target.src = '/images/craft-placeholder.svg';
                        }}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-forest text-sm truncate">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.category}</p>
                        <p className="text-terracotta font-bold text-sm mt-1">
                          ₹{Number(p.price || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </Link>
                    <div className="flex gap-2">
                      <button
                        onClick={() => addToCart(p, 1)}
                        className="btn-primary text-xs py-2 px-3 flex-1"
                      >
                        Move to Cart
                      </button>
                      <button
                        onClick={() => toggleWishlist(p._id)}
                        className="p-2 rounded-full bg-red-50 text-red-500 hover:bg-red-100"
                        title="Remove from wishlist"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Enquiries */}
          {tab === 'enquiries' && (
            <div className="space-y-4">
              {enquiries.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No enquiries sent yet.</p>
              ) : (
                enquiries.map((e) => (
                  <div key={e._id} className="card p-5 flex gap-4">
                    <img
                      src={e.productId?.images?.[0] || '/images/craft-placeholder.svg'}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover"
                      onError={(ev) => {
                        ev.target.src = '/images/craft-placeholder.svg';
                      }}
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-forest text-sm">{e.productId?.name || 'Product'}</p>
                      <p className="text-sm text-gray-600 mt-1">{e.message}</p>
                      <div className="flex justify-between mt-2">
                        <span className="text-xs text-gray-400">
                          {new Date(e.createdAt).toLocaleDateString('en-IN')}
                        </span>
                        <span
                          className={`badge ${
                            e.status === 'new'
                              ? 'bg-blue-100 text-blue-700'
                              : e.status === 'read'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {e.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Profile */}
          {tab === 'profile' && (
            <form onSubmit={saveProfile} className="card p-6 max-w-lg space-y-4">
              <h2 className="font-display font-bold text-forest text-xl">Profile Settings</h2>
              <div>
                <label className="text-sm font-semibold text-forest block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-forest block mb-1">Email</label>
                <input type="email" value={user?.email || ''} disabled className="input-field bg-beige/40" />
              </div>
              <div>
                <label className="text-sm font-semibold text-forest block mb-1">Phone</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-forest block mb-1">Location</label>
                <input
                  type="text"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={savingProfile} className="btn-primary">
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
