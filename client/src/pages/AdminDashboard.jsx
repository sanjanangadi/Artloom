// pages/AdminDashboard.jsx
import { useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  Package,
  ShoppingCart,
  MessageSquare,
  CheckCircle,
  XCircle,
  Trash2,
  Tags,
  Mail,
  PlusCircle,
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [pending, setPending] = useState([]);
  const [allArtisans, setAllArtisans] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [catForm, setCatForm] = useState({ name: '', icon: '🎨', regionHighlight: '', description: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dash, pend, art, usr, prod, cat, ord, enq, cnt] = await Promise.all([
        api.get('/admin/dashboard').catch(() => ({ data: { stats: {} } })),
        api.get('/admin/artisans/pending').catch(() => ({ data: { artisans: [] } })),
        api.get('/admin/artisans').catch(() => ({ data: { artisans: [] } })),
        api.get('/admin/users').catch(() => ({ data: { users: [] } })),
        api.get('/admin/products').catch(() => ({ data: { products: [] } })),
        api.get('/categories?all=true').catch(() => ({ data: { categories: [] } })),
        api.get('/admin/orders').catch(() => ({ data: { orders: [] } })),
        api.get('/admin/enquiries').catch(() => ({ data: { enquiries: [] } })),
        api.get('/contact').catch(() => ({ data: { messages: [] } })),
      ]);
      setStats(dash.data.stats || {});
      setPending(pend.data.artisans || []);
      setAllArtisans(art.data.artisans || []);
      setUsers(usr.data.users || []);
      setProducts(prod.data.products || []);
      setCategories(cat.data.categories || []);
      setOrders(ord.data.orders || []);
      setEnquiries(enq.data.enquiries || []);
      setContacts(cnt.data.messages || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const approveArtisan = async (id) => {
    try {
      await api.put(`/admin/artisans/${id}/approve`);
      toast.success('Artisan approved!');
      fetchData();
    } catch {
      toast.error('Error approving artisan.');
    }
  };

  const rejectArtisan = async (id) => {
    try {
      await api.put(`/admin/artisans/${id}/reject`);
      toast.success('Artisan rejected.');
      fetchData();
    } catch {
      toast.error('Error rejecting artisan.');
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user account?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User removed.');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting user.');
    }
  };

  const deleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product deleted.');
    } catch {
      toast.error('Error deleting product.');
    }
  };

  const handleOrderStatus = async (id, orderStatus) => {
    try {
      await api.put(`/admin/orders/${id}/status`, { orderStatus });
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, orderStatus } : o)));
      toast.success(`Order status updated to ${orderStatus}.`);
    } catch {
      toast.error('Error updating order status.');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return toast.error('Category name is required.');
    try {
      await api.post('/categories', catForm);
      toast.success('Category created!');
      setCatForm({ name: '', icon: '🎨', regionHighlight: '', description: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating category.');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted.');
      fetchData();
    } catch {
      toast.error('Error deleting category.');
    }
  };

  const resolveContact = async (id) => {
    try {
      await api.put(`/contact/${id}/resolve`);
      setContacts((prev) => prev.map((c) => (c._id === id ? { ...c, status: 'resolved' } : c)));
      toast.success('Contact message marked resolved.');
    } catch {
      toast.error('Error updating message.');
    }
  };

  const statCards = [
    { label: 'Total Customers', value: stats.totalUsers || 0, icon: <Users size={24} />, color: 'bg-blue-50 text-blue-600' },
    { label: 'Approved Artisans', value: stats.totalArtisans || 0, icon: <Users size={24} />, color: 'bg-green-50 text-green-600' },
    { label: 'Pending Artisans', value: stats.pendingArtisans || 0, icon: <Users size={24} />, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Active Products', value: stats.totalProducts || 0, icon: <Package size={24} />, color: 'bg-purple-50 text-purple-600' },
    { label: 'Categories', value: stats.totalCategories || categories.length, icon: <Tags size={24} />, color: 'bg-amber-50 text-amber-700' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: <ShoppingCart size={24} />, color: 'bg-terracotta/10 text-terracotta' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} /> },
    { id: 'pending', label: `Pending (${pending.length})`, icon: <Users size={16} /> },
    { id: 'artisans', label: 'Artisans', icon: <Users size={16} /> },
    { id: 'users', label: 'Users', icon: <Users size={16} /> },
    { id: 'categories', label: 'Categories', icon: <Tags size={16} /> },
    { id: 'products', label: 'Products', icon: <Package size={16} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingCart size={16} /> },
    { id: 'enquiries', label: 'Enquiries', icon: <MessageSquare size={16} /> },
    { id: 'contacts', label: 'Contact Inbox', icon: <Mail size={16} /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="section-title">Admin Dashboard</h1>
      <p className="text-gray-500 mb-8">Manage ARTLOOM users, artisans, crafts, categories, and orders</p>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              tab === t.id ? 'bg-forest text-white shadow' : 'bg-beige text-forest hover:bg-beige-dark'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center py-10 text-gray-400">Loading admin data...</p>
      ) : (
        <>
          {/* Overview */}
          {tab === 'overview' && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {statCards.map((s) => (
                <div key={s.label} className="card p-5 flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.color}`}>{s.icon}</div>
                  <div>
                    <p className="text-2xl font-bold text-forest">{s.value}</p>
                    <p className="text-sm text-gray-500">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pending Artisans */}
          {tab === 'pending' && (
            <div className="space-y-4">
              {pending.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No pending artisan applications.</p>
              ) : (
                pending.map((a) => (
                  <div key={a._id} className="card p-5 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1">
                      <p className="font-bold text-forest">{a.name}</p>
                      <p className="text-sm text-gray-500">
                        {a.email} • {a.phone}
                      </p>
                      <p className="text-sm text-terracotta">
                        {a.craftType} • 📍 {a.location}
                      </p>
                      {a.bio && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{a.bio}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => approveArtisan(a._id)}
                        className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-green-700"
                      >
                        <CheckCircle size={16} /> Approve
                      </button>
                      <button
                        onClick={() => rejectArtisan(a._id)}
                        className="flex items-center gap-1 bg-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-red-600"
                      >
                        <XCircle size={16} /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* All Artisans */}
          {tab === 'artisans' && (
            <div className="space-y-3">
              {allArtisans.map((a) => (
                <div key={a._id} className="card p-4 flex flex-wrap items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-terracotta flex items-center justify-center text-white font-bold">
                    {a.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-forest">{a.name}</p>
                    <p className="text-xs text-gray-500">
                      {a.craftType} • {a.location} • {a.email}
                    </p>
                  </div>
                  <span
                    className={`badge capitalize ${
                      a.artisanStatus === 'approved'
                        ? 'bg-green-100 text-green-700'
                        : a.artisanStatus === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {a.artisanStatus}
                  </span>
                  {a.artisanStatus !== 'approved' && (
                    <button onClick={() => approveArtisan(a._id)} className="text-xs btn-primary py-1.5 px-3">
                      Approve
                    </button>
                  )}
                  <button
                    onClick={() => deleteUser(a._id)}
                    className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
                    title="Delete artisan"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Users */}
          {tab === 'users' && (
            <div className="space-y-3">
              {users.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No customers registered yet.</p>
              ) : (
                users.map((u) => (
                  <div key={u._id} className="card p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-forest flex items-center justify-center text-white font-bold">
                      {u.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-forest">{u.name}</p>
                      <p className="text-xs text-gray-500">
                        {u.email} • {u.phone} • {u.location}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteUser(u._id)}
                      className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
                      title="Delete user"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Categories Management */}
          {tab === 'categories' && (
            <div className="grid lg:grid-cols-3 gap-8">
              <form onSubmit={handleCreateCategory} className="card p-6 space-y-4 h-fit">
                <h3 className="font-display font-bold text-forest text-lg flex items-center gap-2">
                  <PlusCircle size={18} className="text-terracotta" /> Add Craft Category
                </h3>
                <input
                  type="text"
                  placeholder="Category Name *"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="input-field"
                  required
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Icon"
                    value={catForm.icon}
                    onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                    className="input-field text-center"
                  />
                  <input
                    type="text"
                    placeholder="Region Highlight"
                    value={catForm.regionHighlight}
                    onChange={(e) => setCatForm({ ...catForm, regionHighlight: e.target.value })}
                    className="input-field col-span-2"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Short description..."
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="input-field"
                />
                <button type="submit" className="btn-primary w-full">
                  Create Category
                </button>
              </form>

              <div className="lg:col-span-2 space-y-3">
                {categories.map((cat) => (
                  <div key={cat._id} className="card p-4 flex items-center gap-4">
                    <span className="text-2xl">{cat.icon || '🎨'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-forest">{cat.name}</p>
                      <p className="text-xs text-gray-500">
                        {cat.regionHighlight} • {cat.productCount || 0} products
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteCategory(cat._id)}
                      className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
                      title="Delete category"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Products */}
          {tab === 'products' && (
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p._id} className="card p-4 flex items-center gap-4">
                  <img
                    src={p.images?.[0] || '/images/craft-placeholder.svg'}
                    alt=""
                    className="w-12 h-12 rounded-lg object-cover"
                    onError={(e) => {
                      e.target.src = '/images/craft-placeholder.svg';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-forest truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">
                      {p.category} • by {p.artisanId?.name || '-'} • Stock: {p.stock}
                    </p>
                  </div>
                  <p className="font-bold text-terracotta whitespace-nowrap">
                    ₹{Number(p.price).toLocaleString('en-IN')}
                  </p>
                  <button
                    onClick={() => deleteProduct(p._id)}
                    className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
                    title="Delete product"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Orders with Status Management */}
          {tab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No orders yet.</p>
              ) : (
                orders.map((o) => (
                  <div key={o._id} className="card p-4 flex flex-wrap items-center gap-4">
                    <div className="flex-1 min-w-[200px]">
                      <p className="font-semibold text-forest">#{o._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-gray-500">
                        {o.customerId?.name || '-'} ({o.customerId?.email || '-'}) •{' '}
                        {new Date(o.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                      className="text-xs border border-beige-dark rounded-lg px-3 py-1.5 bg-white font-semibold text-forest"
                    >
                      {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <p className="font-bold text-terracotta whitespace-nowrap">
                      ₹{Number(o.totalAmount).toLocaleString('en-IN')}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Enquiries */}
          {tab === 'enquiries' && (
            <div className="space-y-3">
              {enquiries.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No enquiries.</p>
              ) : (
                enquiries.map((e) => (
                  <div key={e._id} className="card p-4">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-semibold text-forest text-sm">
                        {e.customerId?.name || '-'} → {e.artisanId?.name || '-'}
                      </p>
                      <span
                        className={`badge ${
                          e.status === 'new' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {e.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">Product: {e.productId?.name || '-'}</p>
                    <p className="text-sm text-gray-600">{e.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Contact Messages */}
          {tab === 'contacts' && (
            <div className="space-y-3">
              {contacts.length === 0 ? (
                <p className="text-gray-400 text-center py-10">No contact form messages yet.</p>
              ) : (
                contacts.map((c) => (
                  <div key={c._id} className="card p-4 flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-semibold text-forest">
                        {c.subject} <span className="text-xs font-normal text-gray-400">by {c.name} ({c.email})</span>
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{c.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`badge ${
                          c.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {c.status}
                      </span>
                      {c.status !== 'resolved' && (
                        <button onClick={() => resolveContact(c._id)} className="text-xs btn-primary py-1.5 px-3">
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
