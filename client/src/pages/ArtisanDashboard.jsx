// pages/ArtisanDashboard.jsx
import { useState, useEffect } from 'react';
import {
  Package,
  MessageSquare,
  PlusCircle,
  Edit2,
  Trash2,
  User,
  ShoppingBag,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import VerifiedArtisanBadge from '../components/VerifiedArtisanBadge';
import ArtisanVerificationWizard from '../components/ArtisanVerificationWizard';
import LoadingSpinner from '../components/LoadingSpinner';

const FALLBACK_CATEGORIES = [
  'Madhubani Paintings',
  'Warli Art',
  'Pattachitra',
  'Blue Pottery',
  'Handmade Pottery',
  'Traditional Textiles',
  'Handwoven Products',
  'Wooden Handicrafts',
  'Jewellery',
  'Bamboo Crafts',
  'Terracotta Art',
];

export default function ArtisanDashboard() {
  const { user, updateUser } = useAuth();
  const isVerified = user?.role === 'artisan_verified';
  const isUnverified = !isVerified;

  const [tab, setTab] = useState(isVerified ? 'products' : 'verification');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '10',
    location: '',
    imageUrl: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    location: '',
    craftType: '',
    bio: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        location: user.location || '',
        craftType: user.craftType || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (!isVerified && (tab === 'products' || tab === 'orders')) {
      setTab('verification');
    }
  }, [isVerified, tab]);

  useEffect(() => {
    setLoading(true);
    const requests = [
      isVerified
        ? api.get('/products/artisan/my-products').catch(() => ({ data: { products: [] } }))
        : Promise.resolve({ data: { products: [] } }),
      isVerified
        ? api.get('/orders/artisan-orders').catch(() => ({ data: { orders: [] } }))
        : Promise.resolve({ data: { orders: [] } }),
      api.get('/enquiries/my-enquiries').catch(() => ({ data: { enquiries: [] } })),
      api.get('/categories').catch(() => ({ data: { categories: [] } })),
    ];

    Promise.all(requests)
      .then(([p, o, e, c]) => {
        setProducts(p.data.products || []);
        setOrders(o.data.orders || []);
        setEnquiries(e.data.enquiries || []);
        if (c.data.categories?.length > 0) {
          setCategories(c.data.categories.map((cat) => cat.name));
        }
      })
      .finally(() => setLoading(false));
  }, [isVerified]);

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '10',
      location: user?.location || '',
      imageUrl: '',
    });
    setImageFile(null);
    setEditing(null);
    setShowForm(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isVerified) {
      return toast.error('Only verified artisans can publish products.');
    }
    if (!form.name || !form.description || !form.price || !form.category) {
      return toast.error('Name, description, price, and category are required.');
    }
    setSavingProduct(true);
    try {
      const payload = new FormData();
      payload.append('name', form.name);
      payload.append('description', form.description);
      payload.append('price', form.price);
      payload.append('category', form.category);
      payload.append('stock', form.stock || '10');
      payload.append('location', form.location || user?.location || 'India');
      if (form.imageUrl) payload.append('imageUrl', form.imageUrl);
      if (imageFile) payload.append('images', imageFile);

      if (editing) {
        const res = await api.put(`/products/${editing}`, payload);
        setProducts((prev) => prev.map((p) => (p._id === editing ? res.data.product : p)));
        toast.success('Product updated!');
      } else {
        const res = await api.post('/products', payload);
        setProducts((prev) => [res.data.product, ...prev]);
        toast.success('Product published to marketplace!');
      }
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      category: p.category,
      stock: (p.stock ?? 10).toString(),
      location: p.location || '',
      imageUrl: p.images?.[0] || '',
    });
    setImageFile(null);
    setEditing(p._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting product.');
    }
  };

  const updateOrderStatus = async (orderId, orderStatus) => {
    try {
      await api.put(`/orders/${orderId}/artisan-status`, { orderStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, orderStatus } : o)));
      toast.success(`Order updated to ${orderStatus}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating order status.');
    }
  };

  const markEnquiry = async (id, status) => {
    try {
      await api.put(`/enquiries/${id}/status`, { status });
      setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, status } : e)));
      toast.success(`Marked as ${status}.`);
    } catch {
      toast.error('Error updating enquiry.');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/artisans/profile', profileForm);
      updateUser(res.data.artisan);
      toast.success('Artisan profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Unverified artisans cannot see or access seller product creation or order fulfillment
  const tabs = isVerified
    ? [
        { id: 'products', label: `My Products (${products.length})`, icon: <Package size={16} /> },
        { id: 'orders', label: `Orders (${orders.length})`, icon: <ShoppingBag size={16} /> },
        { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: <MessageSquare size={16} /> },
        { id: 'verification', label: 'Verification & e-KYC', icon: <ShieldCheck size={16} /> },
        { id: 'profile', label: 'Artisan Profile', icon: <User size={16} /> },
      ]
    : [
        { id: 'verification', label: 'Verification & e-KYC', icon: <ShieldCheck size={16} /> },
        { id: 'profile', label: 'Artisan Profile', icon: <User size={16} /> },
      ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-up">
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <h1 className="section-title mb-0">Artisan Dashboard</h1>
        {isVerified ? (
          <VerifiedArtisanBadge size="lg" />
        ) : (
          <span className="badge bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center gap-1.5">
            <Lock size={13} /> Seller Tools Locked
          </span>
        )}
      </div>
      <p className="text-slate-400 mb-6">Welcome, {user?.name}</p>

      {isUnverified && (
        <div className="bg-amber-500/10 border border-amber-400/30 text-amber-200 p-4 rounded-2xl mb-6 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            ⏳ Your account role is <strong className="font-mono">artisan_unverified</strong>. Product creation is hidden and locked until you complete Aadhaar Sandbox verification, submit craft proof, and receive admin approval.
          </span>
          {tab !== 'verification' && (
            <button
              type="button"
              onClick={() => setTab('verification')}
              className="btn-primary text-xs py-2 px-4 whitespace-nowrap"
            >
              Complete Verification →
            </button>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
              tab === t.id
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-transparent shadow'
                : 'bg-white/[0.05] border-white/10 text-slate-300 hover:bg-white/[0.1] hover:text-white'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner message="Loading artisan workspace..." />
      ) : (
        <>
          {/* Seller Products Tab — strictly rendered ONLY for verified artisans */}
          {isVerified && tab === 'products' && (
            <div>
              <button
                onClick={() => {
                  if (showForm) resetForm();
                  else {
                    resetForm();
                    setShowForm(true);
                  }
                }}
                className="btn-primary flex items-center gap-2 mb-6"
              >
                <PlusCircle size={18} /> {showForm ? 'Cancel' : 'Add New Craft'}
              </button>

              {showForm && (
                <form onSubmit={handleSave} className="card p-6 mb-8 space-y-4">
                  <h3 className="font-display font-bold text-white text-lg">
                    {editing ? 'Edit Product' : 'Add New Handcrafted Product'}
                  </h3>
                  <input
                    type="text"
                    placeholder="Product Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                    required
                  />
                  <textarea
                    placeholder="Detailed Craft Description (min 10 characters) *"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="input-field"
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="number"
                      min="1"
                      placeholder="Price (₹) *"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="input-field"
                      required
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Inventory Stock"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="Origin Location"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">Select Category *</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Upload Craft Photo (Optional)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                        className="input-field py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Or Image Path / URL (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="/images/pottery-jaipur.jpg"
                        value={form.imageUrl}
                        onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={savingProduct} className="btn-primary">
                    {savingProduct ? 'Saving...' : editing ? 'Update Product' : 'Publish Product'}
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {products.length === 0 ? (
                  <div className="glass text-slate-400 text-center py-12">
                    No products listed yet. Click &ldquo;Add New Craft&rdquo; to publish your first creation!
                  </div>
                ) : (
                  products.map((p) => (
                    <div key={p._id} className="card p-4 flex gap-4 items-center">
                      <img
                        src={p.images?.[0] || '/images/craft-placeholder.svg'}
                        alt={p.name}
                        className="w-16 h-16 rounded-xl object-cover border border-white/10"
                        onError={(e) => {
                          e.target.src = '/images/craft-placeholder.svg';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white truncate">{p.name}</p>
                        <p className="text-sm text-slate-400">
                          {p.category} • Stock: {p.stock}
                        </p>
                      </div>
                      <p className="font-bold accent-gradient-text whitespace-nowrap">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(p)}
                          className="p-2 bg-blue-500/15 text-blue-300 rounded-lg hover:bg-blue-500/25"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="p-2 bg-rose-500/15 text-rose-300 rounded-lg hover:bg-rose-500/25"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Customer Orders Tab (Verified artisans only) */}
          {isVerified && tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="glass text-slate-400 text-center py-12">
                  No customer orders for your crafts yet.
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="card p-5">
                    <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                      <div>
                        <p className="font-bold text-white text-sm">
                          Order #{order._id.slice(-8).toUpperCase()} — {order.customerId?.name || 'Customer'}
                        </p>
                        <p className="text-xs text-slate-400">
                          {order.shippingAddress?.city}, {order.shippingAddress?.state} •{' '}
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="badge bg-white/[0.08] border border-white/15 text-amber-300 capitalize">
                          {order.orderStatus}
                        </span>
                        {order.orderStatus !== 'cancelled' && order.orderStatus !== 'delivered' && (
                          <select
                            value={order.orderStatus}
                            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                            className="text-xs border border-white/15 rounded-lg px-2.5 py-1.5 bg-slate-900 text-slate-100"
                          >
                            <option value="pending" disabled>
                              pending
                            </option>
                            <option value="confirmed">confirmed</option>
                            <option value="shipped">shipped</option>
                            <option value="delivered">delivered</option>
                          </select>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2 border-t border-white/[0.08] pt-3">
                      {(order.artisanItems || order.items)?.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="font-medium text-slate-200">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-semibold accent-gradient-text">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Enquiries Tab */}
          {isVerified && tab === 'enquiries' && (
            <div className="space-y-4">
              {enquiries.length === 0 ? (
                <div className="glass text-slate-400 text-center py-12">No enquiries received.</div>
              ) : (
                enquiries.map((e) => (
                  <div key={e._id} className="card p-5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-white">{e.customerId?.name || 'Customer'}</p>
                        <p className="text-xs text-slate-400">
                          {e.customerId?.email} • {e.customerId?.phone}
                        </p>
                      </div>
                      <span
                        className={`badge ${
                          e.status === 'new'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                            : e.status === 'read'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        }`}
                      >
                        {e.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mb-2">
                      Product: <strong className="text-slate-200">{e.productId?.name || '-'}</strong>
                    </p>
                    <p className="text-sm text-slate-200 bg-white/[0.04] border border-white/10 p-3 rounded-xl">
                      {e.message}
                    </p>
                    <div className="flex gap-2 mt-3">
                      {e.status === 'new' && (
                        <button onClick={() => markEnquiry(e._id, 'read')} className="text-xs btn-secondary py-1.5 px-3">
                          Mark Read
                        </button>
                      )}
                      {e.status !== 'replied' && (
                        <button onClick={() => markEnquiry(e._id, 'replied')} className="text-xs btn-primary py-1.5 px-3">
                          Mark Replied
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Verification & e-KYC Tab */}
          {tab === 'verification' && (
            <ArtisanVerificationWizard onVerified={() => setTab('products')} />
          )}

          {/* Editable Artisan Profile Tab */}
          {tab === 'profile' && (
            <form onSubmit={handleProfileSave} className="card p-6 max-w-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-white text-xl">Artisan Profile</h3>
                <span
                  className={`badge capitalize ${
                    user?.role === 'artisan_verified'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : user?.artisanStatus === 'rejected'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                  }`}
                >
                  {user?.artisanProfile?.verificationStatus || user?.artisanStatus}
                </span>
              </div>
              <input
                type="text"
                placeholder="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="input-field"
                required
              />
              <input
                type="tel"
                placeholder="Phone"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-field"
                required
              />
              <input
                type="text"
                placeholder="Region / City & State"
                value={profileForm.location}
                onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                className="input-field"
              />
              <select
                value={profileForm.craftType}
                onChange={(e) => setProfileForm({ ...profileForm, craftType: e.target.value })}
                className="input-field"
              >
                <option value="">Select Craft Specialisation</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <textarea
                rows={4}
                placeholder="Artisan biography..."
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="input-field"
              />
              <button type="submit" disabled={savingProfile} className="btn-primary">
                {savingProfile ? 'Saving...' : 'Update Artisan Profile'}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
