// pages/RegisterPage.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const FALLBACK_CRAFTS = [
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

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'artisan' ? 'artisan' : 'customer';
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: defaultRole,
    location: '',
    craftType: '',
    bio: '',
  });
  const [crafts, setCrafts] = useState(FALLBACK_CRAFTS);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        if (res.data.categories?.length > 0) {
          setCrafts(res.data.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.password) {
      return toast.error('Please fill all required fields.');
    }
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match.');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const { user, message } = await register(form);
      toast.success(message);
      if (user.role === 'artisan') navigate('/dashboard/artisan');
      else navigate('/dashboard/customer');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
      <div className="card w-full max-w-lg p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-terracotta/10 mb-4">
            <UserPlus size={28} className="text-terracotta" />
          </div>
          <h1 className="text-2xl font-display font-bold text-forest">Create ARTLOOM Account</h1>
          <p className="text-gray-500 text-sm mt-1">Join as a {form.role}</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => update('role', 'customer')}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${
              form.role === 'customer' ? 'bg-terracotta text-white shadow' : 'bg-beige text-forest'
            }`}
          >
            🛍️ Customer
          </button>
          <button
            type="button"
            onClick={() => update('role', 'artisan')}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${
              form.role === 'artisan' ? 'bg-terracotta text-white shadow' : 'bg-beige text-forest'
            }`}
          >
            🧑‍🎨 Artisan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className="input-field"
            required
          />
          <input
            type="email"
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            className="input-field"
            required
          />
          <input
            type="tel"
            placeholder="Phone Number *"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            className="input-field"
            required
          />

          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Password (min 6 chars) *"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              className="input-field pr-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <input
            type="password"
            placeholder="Confirm Password *"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            className="input-field"
            required
          />

          {form.role === 'artisan' && (
            <>
              <input
                type="text"
                placeholder="City & State (e.g. Channapatna, Karnataka)"
                value={form.location}
                onChange={(e) => update('location', e.target.value)}
                className="input-field"
              />
              <select
                value={form.craftType}
                onChange={(e) => update('craftType', e.target.value)}
                className="input-field"
              >
                <option value="">Select Craft Specialisation</option>
                {crafts.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <textarea
                placeholder="Share your craft story and experience..."
                rows={3}
                value={form.bio}
                onChange={(e) => update('bio', e.target.value)}
                className="input-field"
              />
              <p className="text-xs text-orange-600 bg-orange-50 p-3 rounded-xl">
                ⏳ Artisan accounts are verified by an administrator before publishing products.
              </p>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-terracotta font-semibold hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
