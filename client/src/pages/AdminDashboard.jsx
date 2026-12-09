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
  ShieldCheck,
  FileText,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import VerifiedArtisanBadge from '../components/VerifiedArtisanBadge';
import LoadingSpinner from '../components/LoadingSpinner';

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
  const [rejectReasons, setRejectReasons] = useState({});
  const [previewProof, setPreviewProof] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [queueFilter, setQueueFilter] = useState('all'); // 'all' | 'ready' | 'incomplete'

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dash, pend, art, usr, prod, cat, ord, enq, cnt] = await Promise.all([
        api.get('/admin/dashboard').catch(() => ({ data: { stats: {} } })),
        api.get('/admin/pending-artisans').catch(() => ({ data: { artisans: [] } })),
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
    setProcessingId(id);
    try {
      const res = await api.patch(`/admin/verify-artisan/${id}`, { action: 'APPROVE' });
      toast.success(res.data.message || 'Artisan verified and upgraded!');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error approving artisan.');
    } finally {
      setProcessingId(null);
    }
  };

  const rejectArtisan = async (id) => {
    setProcessingId(id);
    try {
      const res = await api.patch(`/admin/verify-artisan/${id}`, {
        action: 'REJECT',
        rejectionReason: rejectReasons[id] || '',
      });
      toast.success(res.data.message || 'Artisan verification rejected.');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error rejecting artisan.');
    } finally {
      setProcessingId(null);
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
    { label: 'Total Customers', value: stats.totalUsers || 0, icon: <Users size={24} />, color: 'bg-blue-500/20 text-blue-300' },
    { label: 'Verified Artisans', value: stats.totalArtisans || 0, icon: <ShieldCheck size={24} />, color: 'bg-emerald-500/20 text-emerald-300' },
    { label: 'Pending Verification', value: stats.pendingArtisans || 0, icon: <Users size={24} />, color: 'bg-amber-500/20 text-amber-300' },
    { label: 'Active Products', value: stats.totalProducts || 0, icon: <Package size={24} />, color: 'bg-purple-500/20 text-purple-300' },
    { label: 'Categories', value: stats.totalCategories || categories.length, icon: <Tags size={24} />, color: 'bg-orange-500/20 text-orange-300' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: <ShoppingCart size={24} />, color: 'bg-rose-500/20 text-rose-300' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} /> },
    { id: 'pending', label: `Verification Queue (${pending.length})`, icon: <ShieldCheck size={16} /> },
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
      <p className="text-slate-400 mb-8">Verify artisans, inspect Aadhaar & craft proofs, and manage ARTLOOM</p>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all border ${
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
        <LoadingSpinner message="Loading admin dashboard..." />
      ) : (
        <>
          {/* Overview */}
          {tab === 'overview' && (
            <div className="space-y-6">
              {pending.length > 0 && (
                <div className="glass p-5 border border-amber-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center flex-shrink-0">
                      <ShieldCheck size={22} />
                    </div>
                    <div>
                      <p className="font-display font-bold text-white">
                        {pending.length} Artisan Verification{pending.length !== 1 ? 's' : ''} Awaiting Review
                      </p>
                      <p className="text-xs text-slate-300">
                        Inspect Aadhaar sandbox verification & craft proof documents to upgrade artisans.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('pending')}
                    className="btn-primary text-xs py-2.5 px-5 whitespace-nowrap"
                  >
                    Review Queue →
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {statCards.map((s) => (
                  <div key={s.label} className="card p-5 flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.color}`}>{s.icon}</div>
                    <div>
                      <p className="text-2xl font-bold text-white">{s.value}</p>
                      <p className="text-sm text-slate-400">{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending Artisans Verification Queue */}
          {tab === 'pending' && (() => {
            const filteredPending = pending.filter((a) => {
              const prof = a.artisanProfile || {};
              const ready = Boolean(prof.isAadhaarVerified && prof.craftProofUrl);
              if (queueFilter === 'ready') return ready;
              if (queueFilter === 'incomplete') return !ready;
              return true;
            });

            return (
              <div className="space-y-4">
                {pending.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      Showing {filteredPending.length} of {pending.length} unverified artisan applications
                    </p>
                    <div className="flex gap-2">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'ready', label: 'Ready (Aadhaar + Proof)' },
                        { id: 'incomplete', label: 'Incomplete Docs' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setQueueFilter(f.id)}
                          className={`text-xs px-3 py-1.5 rounded-full font-semibold border transition-colors ${
                            queueFilter === f.id
                              ? 'bg-orange-500/25 border-orange-400 text-amber-200'
                              : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredPending.length === 0 ? (
                  <div className="glass text-slate-400 text-center py-12">
                    No pending artisan verification applications match this filter.
                  </div>
                ) : (
                  filteredPending.map((a) => {
                    const prof = a.artisanProfile || {};
                    const isPdf = /\.pdf$/i.test(prof.craftProofUrl || '');
                    const isReady = Boolean(prof.isAadhaarVerified && prof.craftProofUrl);
                    const isBusy = processingId === a._id;
                    return (
                      <div key={a._id} className="card p-6 space-y-4">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-display font-bold text-lg text-white">{a.name}</p>
                              <span className="badge bg-amber-500/20 border border-amber-400/35 text-amber-200">
                                {prof.verificationStatus || 'PENDING'}
                              </span>
                              {a.isPhoneVerified && (
                                <span className="badge bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                                  Mobile Verified
                                </span>
                              )}
                              {isReady && (
                                <span className="badge bg-indigo-500/20 border border-indigo-400/30 text-indigo-200">
                                  Docs Complete
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-slate-300">
                              📞 {a.phone} {a.email ? `• ✉️ ${a.email}` : ''}
                            </p>
                            <p className="text-sm text-amber-300 font-medium">
                              {prof.craftSpecialisation || a.craftType || 'Traditional Crafts'} • 📍{' '}
                              {prof.region || a.location}
                            </p>
                            {a.bio && <p className="text-xs text-slate-400 mt-1 line-clamp-2">{a.bio}</p>}
                          </div>

                          {/* Aadhaar Verification Summary */}
                          <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4 min-w-[240px] space-y-1.5">
                            <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                              <ShieldCheck
                                size={15}
                                className={prof.isAadhaarVerified ? 'text-emerald-400' : 'text-amber-400'}
                              />
                              Aadhaar Status:{' '}
                              <span className={prof.isAadhaarVerified ? 'text-emerald-300' : 'text-rose-300'}>
                                {prof.isAadhaarVerified ? 'Verified (Sandbox)' : 'Not Verified'}
                              </span>
                            </p>
                            <p className="text-xs font-mono text-slate-200">
                              ID: {prof.aadhaarMasked || (prof.aadhaarLast4 ? `XXXX-XXXX-${prof.aadhaarLast4}` : '—')}
                            </p>
                            {prof.aadhaarConsentTimestamp && (
                              <p className="text-[11px] text-slate-400">
                                Consent: {new Date(prof.aadhaarConsentTimestamp).toLocaleString('en-IN')}
                              </p>
                            )}
                          </div>

                          {/* Craft Proof Inspection */}
                          <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4 min-w-[220px] space-y-2">
                            <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                              <FileText size={15} className="text-orange-400" />
                              {prof.craftProofType || 'Craft Proof'}
                            </p>
                            {prof.craftProofUrl ? (
                              <div className="flex items-center gap-3">
                                {!isPdf && (
                                  <img
                                    src={prof.craftProofUrl}
                                    alt="Craft proof"
                                    className="w-14 h-14 rounded-lg object-cover border border-white/15 cursor-pointer"
                                    onClick={() => setPreviewProof({ name: a.name, url: prof.craftProofUrl })}
                                  />
                                )}
                                <button
                                  type="button"
                                  onClick={() => setPreviewProof({ name: a.name, url: prof.craftProofUrl, isPdf })}
                                  className="text-xs text-amber-300 hover:underline inline-flex items-center gap-1 font-semibold"
                                >
                                  Inspect Proof <ExternalLink size={12} />
                                </button>
                              </div>
                            ) : (
                              <p className="text-xs text-rose-300">No craft proof uploaded yet.</p>
                            )}
                          </div>
                        </div>

                        {/* Admin Decision Controls */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-3 border-t border-white/[0.08]">
                          <input
                            type="text"
                            placeholder="Optional rejection reason (if rejecting)..."
                            value={rejectReasons[a._id] || ''}
                            onChange={(e) =>
                              setRejectReasons((prev) => ({ ...prev, [a._id]: e.target.value }))
                            }
                            className="input-field text-xs py-2 flex-1"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => approveArtisan(a._id)}
                              disabled={isBusy}
                              className="flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-emerald-500 transition-colors disabled:opacity-50"
                            >
                              <CheckCircle size={15} /> {isBusy ? 'Processing...' : 'Approve & Verify'}
                            </button>
                            <button
                              onClick={() => rejectArtisan(a._id)}
                              disabled={isBusy}
                              className="flex items-center gap-1.5 bg-rose-600 text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-rose-500 transition-colors disabled:opacity-50"
                            >
                              <XCircle size={15} /> Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })()}

          {/* All Artisans */}
          {tab === 'artisans' && (
            <div className="space-y-3">
              {allArtisans.map((a) => (
                <div key={a._id} className="card p-4 flex flex-wrap items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-rose-500 flex items-center justify-center text-white font-bold">
                    {a.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-white">{a.name}</p>
                      {a.role === 'artisan_verified' && <VerifiedArtisanBadge />}
                    </div>
                    <p className="text-xs text-slate-400">
                      {a.craftType || a.artisanProfile?.craftSpecialisation} • {a.location} • {a.phone}
                      {a.artisanProfile?.aadhaarLast4 && ` • Aadhaar: XXXX-XXXX-${a.artisanProfile.aadhaarLast4}`}
                    </p>
                  </div>
                  <span
                    className={`badge capitalize ${
                      a.role === 'artisan_verified'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : a.artisanStatus === 'rejected'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                    }`}
                  >
                    {a.artisanProfile?.verificationStatus || a.artisanStatus}
                  </span>
                  {a.role !== 'artisan_verified' && (
                    <button onClick={() => approveArtisan(a._id)} className="text-xs btn-primary py-1.5 px-3">
                      Verify & Upgrade
                    </button>
                  )}
                  <button
                    onClick={() => deleteUser(a._id)}
                    className="p-2 bg-rose-500/15 text-rose-300 rounded-lg hover:bg-rose-500/25"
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
                <div className="glass text-slate-400 text-center py-10">No customers registered yet.</div>
              ) : (
                users.map((u) => (
                  <div key={u._id} className="card p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {u.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{u.name}</p>
                      <p className="text-xs text-slate-400 truncate">
                        {u.email || 'Mobile user'} • {u.phone} • {u.location}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteUser(u._id)}
                      className="p-2 bg-rose-500/15 text-rose-300 rounded-lg hover:bg-rose-500/25"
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
                <h3 className="font-display font-bold text-white text-lg flex items-center gap-2">
                  <PlusCircle size={18} className="text-amber-300" /> Add Craft Category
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
                      <p className="font-semibold text-white">{cat.name}</p>
                      <p className="text-xs text-slate-400">
                        {cat.regionHighlight} • {cat.productCount || 0} products
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteCategory(cat._id)}
                      className="p-2 bg-rose-500/15 text-rose-300 rounded-lg hover:bg-rose-500/25"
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
                    className="w-12 h-12 rounded-lg object-cover border border-white/10"
                    onError={(e) => {
                      e.target.src = '/images/craft-placeholder.svg';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{p.name}</p>
                    <p className="text-xs text-slate-400">
                      {p.category} • by {p.artisanId?.name || '-'} • Stock: {p.stock}
                    </p>
                  </div>
                  <p className="font-bold accent-gradient-text whitespace-nowrap">
                    ₹{Number(p.price).toLocaleString('en-IN')}
                  </p>
                  <button
                    onClick={() => deleteProduct(p._id)}
                    className="p-2 bg-rose-500/15 text-rose-300 rounded-lg hover:bg-rose-500/25"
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
                <div className="glass text-slate-400 text-center py-10">No orders yet.</div>
              ) : (
                orders.map((o) => (
                  <div key={o._id} className="card p-4 flex flex-wrap items-center gap-4">
                    <div className="flex-1 min-w-[200px]">
                      <p className="font-semibold text-white">#{o._id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-slate-400">
                        {o.customerId?.name || '-'} ({o.customerId?.email || '-'}) •{' '}
                        {new Date(o.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                      className="text-xs border border-white/15 rounded-lg px-3 py-1.5 bg-slate-900 font-semibold text-slate-100"
                    >
                      {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <p className="font-bold accent-gradient-text whitespace-nowrap">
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
                <div className="glass text-slate-400 text-center py-10">No enquiries.</div>
              ) : (
                enquiries.map((e) => (
                  <div key={e._id} className="card p-4">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-semibold text-white text-sm">
                        {e.customerId?.name || '-'} → {e.artisanId?.name || '-'}
                      </p>
                      <span
                        className={`badge ${
                          e.status === 'new'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        }`}
                      >
                        {e.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mb-1">Product: {e.productId?.name || '-'}</p>
                    <p className="text-sm text-slate-200">{e.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Contact Messages */}
          {tab === 'contacts' && (
            <div className="space-y-3">
              {contacts.length === 0 ? (
                <div className="glass text-slate-400 text-center py-10">No contact form messages yet.</div>
              ) : (
                contacts.map((c) => (
                  <div key={c._id} className="card p-4 flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-semibold text-white">
                        {c.subject} <span className="text-xs font-normal text-slate-400">by {c.name} ({c.email})</span>
                      </p>
                      <p className="text-sm text-slate-300 mt-1">{c.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`badge ${
                          c.status === 'resolved'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-400/30'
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

      {/* Craft Proof Modal Preview */}
      {previewProof && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="glass-strong max-w-2xl w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-white">
                Craft Proof — {previewProof.name}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                Close
              </button>
            </div>
            {previewProof.isPdf ? (
              <iframe
                src={previewProof.url}
                title="Craft Proof PDF"
                className="w-full h-[65vh] rounded-xl bg-white"
              />
            ) : (
              <img
                src={previewProof.url}
                alt="Craft proof document"
                className="w-full max-h-[70vh] object-contain rounded-xl bg-slate-900"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
