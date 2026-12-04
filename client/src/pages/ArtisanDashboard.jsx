// pages/ArtisanDashboard.jsx
import { useState, useEffect } from 'react';
import { Package, MessageSquare, PlusCircle, Edit2, Trash2, User, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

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
  const [tab, setTab] = useState('products');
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
    setLoading(true);
    Promise.all([
      api.get('/products/artisan/my-products').catch(() => ({ data: { products: [] } })),
      api.get('/orders/artisan-orders').catch(() => ({ data: { orders: [] } })),
      api.get('/enquiries/my-enquiries').catch(() => ({ data: { enquiries: [] } })),
      api.get('/categories').catch(() => ({ data: { categories: [] } })),
    ])
      .then(([p, o, e, c]) => {
        setProducts(p.data.products || []);
        setOrders(o.data.orders || []);
        setEnquiries(e.data.enquiries || []);
        if (c.data.categories?.length > 0) {
          setCategories(c.data.categories.map((cat) => cat.name));
        }
      })
      .finally(() => setLoading(false));
  }, []);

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
    if (!form.name || !form.description || !form.price || !form.category) {
      return toast.error('Name, description, price, and category are required.');
    }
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
        toast.success('Product created!');
      }
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product.');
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
    } catch {
      toast.error('Error deleting product.');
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

  const isPending = user?.artisanStatus === 'pending';

  const tabs = [
    { id: 'products', label: `My Products (${products.length})`, icon: <Package size={16} /> },
    { id: 'orders', label: `Orders (${orders.length})`, icon: <ShoppingBag size={16} /> },
    { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: <MessageSquare size={16} /> },
    { id: 'profile', label: 'Artisan Profile', icon: <User size={16} /> },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="section-title">Artisan Dashboard</h1>
      <p className="text-gray-500 mb-3">Welcome, {user?.name} 👋</p>

      {isPending && (
        <div className="bg-orange-50 border border-orange-200 text-orange-700 p-4 rounded-xl mb-6 text-sm font-medium">
          ⏳ Your artisan account is pending admin approval. Once approved, you can publish crafts to the marketplace.
        </div>
      )}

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
        <p className="text-center py-10 text-gray-400">Loading...</p>
      ) : (
        <>
          {/* Products Tab */}
          {tab === 'products' && (
            <div>
              {!isPending && (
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
              )}

              {showForm && (
                <form onSubmit={handleSave} className="card p-6 mb-8 space-y-4">
                  <h3 className="font-display font-bold text-forest text-lg">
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
                      <label className="text-xs font-semibold text-forest block mb-1">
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
                      <label className="text-xs font-semibold text-forest block mb-1">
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
                  <button type="submit" className="btn-primary">
                    {editing ? 'Update Product' : 'Publish Product'}
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {products.length === 0 ? (
                  <p className="text-gray-400 text-center py-10">No products listed yet.</p>
                ) : (
                  products.map((p) => (
                    <div key={p._id} className="card p-4 flex gap-4 items-center">
                      <img
                        src={p.images?.[0] || '/images/craft-placeholder.svg'}
                        alt={p.name}
                        className="w-16 h-16 rounded-lg object-cover"
                        onError={(e) => {
                          e.target.src = '/images/craft-placeholder.svg';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-forest truncate">{p.name}</p>
                        <p className="text-sm text-gray-500">
                          {p.category} • Stock: {p.stock}
                        </p>
                      </div>
                      <p className="font-bold text-terracotta whitespace-nowrap">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(p)}
                          className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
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

          {/* Customer Orders Tab */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No customer orders for your crafts yet.</p>
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="card p-5">
                    <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                      <div>
                        <p className="font-bold text-forest text-sm">
                          Order #{order._id.slice(-8).toUpperCase()} — {order.customerId?.name || 'Customer'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {order.shippingAddress?.city}, {order.shippingAddress?.state} •{' '}
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="badge bg-beige text-forest capitalize">{order.orderStatus}</span>
                        {order.orderStatus !== 'cancelled' && order.orderStatus !== 'delivered' && (
                          <select
                            value={order.orderStatus}
                            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                            className="text-xs border border-beige-dark rounded-lg px-2 py-1 bg-white text-forest"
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
                    <div className="space-y-2 border-t border-beige pt-3">
                      {(order.artisanItems || order.items)?.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="font-medium text-forest">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-semibold text-terracotta">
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
          {tab === 'enquiries' && (
            <div className="space-y-4">
              {enquiries.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No enquiries received.</p>
              ) : (
                enquiries.map((e) => (
                  <div key={e._id} className="card p-5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-forest">{e.customerId?.name || 'Customer'}</p>
                        <p className="text-xs text-gray-400">
                          {e.customerId?.email} • {e.customerId?.phone}
                        </p>
                      </div>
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
                    <p className="text-sm text-gray-500 mb-1">
                      Product: <strong>{e.productId?.name || '-'}</strong>
                    </p>
                    <p className="text-sm text-gray-600 bg-beige/50 p-3 rounded-lg">{e.message}</p>
                    <div className="flex gap-2 mt-3">
                      {e.status === 'new' && (
                        <button onClick={() => markEnquiry(e._id, 'read')} className="text-xs btn-secondary py-1 px-3">
                          Mark Read
                        </button>
                      )}
                      {e.status !== 'replied' && (
                        <button onClick={() => markEnquiry(e._id, 'replied')} className="text-xs btn-primary py-1 px-3">
                          Mark Replied
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Editable Artisan Profile Tab */}
          {tab === 'profile' && (
            <form onSubmit={handleProfileSave} className="card p-6 max-w-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-forest text-xl">Artisan Profile</h3>
                <span
                  className={`badge capitalize ${
                    user?.artisanStatus === 'approved'
                      ? 'bg-green-100 text-green-700'
                      : user?.artisanStatus === 'pending'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {user?.artisanStatus}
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
