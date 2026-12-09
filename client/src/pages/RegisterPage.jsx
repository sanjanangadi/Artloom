// pages/RegisterPage.jsx
// Supports both Step A Mobile OTP Signup and Email + Password Registration

import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, Eye, EyeOff, Smartphone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { sanitizeDigits } from '../utils/verhoeff';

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
  const isArtisanParam = ['artisan', 'artisan_unverified'].includes(searchParams.get('role'));
  const [signupMode, setSignupMode] = useState('otp'); // 'otp' | 'email'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: isArtisanParam ? 'artisan_unverified' : 'customer',
    location: '',
    craftType: '',
    bio: '',
  });
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [sandboxHint, setSandboxHint] = useState('');
  const [crafts, setCrafts] = useState(FALLBACK_CRAFTS);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, sendMobileOtp, verifyMobileOtp } = useAuth();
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

  const redirectAfterSignup = (user) => {
    if (user.role === 'artisan_unverified') navigate('/onboarding/artisan');
    else if (user.role === 'artisan_verified') navigate('/dashboard/artisan');
    else navigate('/dashboard/customer');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const cleanPhone = sanitizeDigits(form.phone);
    if (!form.name.trim()) return toast.error('Please enter your full name.');
    if (cleanPhone.length !== 10) return toast.error('Please enter a valid 10-digit mobile number.');

    setLoading(true);
    try {
      const data = await sendMobileOtp(cleanPhone);
      setOtpSent(true);
      setSandboxHint(data.sandboxOtp || '123456');
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpSignup = async (e) => {
    e.preventDefault();
    const cleanPhone = sanitizeDigits(form.phone);
    setLoading(true);
    try {
      const { user, message } = await verifyMobileOtp({
        phone: cleanPhone,
        otp,
        role: form.role,
        name: form.name.trim(),
        location: form.location,
        craftType: form.craftType,
        bio: form.bio,
      });
      toast.success(message);
      redirectAfterSignup(user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = sanitizeDigits(form.phone);
    if (!form.name || !form.email || cleanPhone.length !== 10 || !form.password) {
      return toast.error('Please fill all required fields with a valid 10-digit mobile number.');
    }
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match.');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const { user, message } = await register({ ...form, phone: cleanPhone });
      toast.success(message);
      redirectAfterSignup(user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const isArtisanRole = form.role === 'artisan_unverified';

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
      <div className="card w-full max-w-lg p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-orange-500/15 border border-orange-400/30 mb-4">
            <UserPlus size={28} className="text-amber-300" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Create ARTLOOM Account</h1>
          <p className="text-slate-400 text-sm mt-1">
            Join as a {isArtisanRole ? 'Local Artisan' : 'Customer'}
          </p>
        </div>

        {/* Role Selector */}
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => update('role', 'customer')}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all border ${
              form.role === 'customer'
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-transparent shadow'
                : 'bg-white/[0.04] border-white/10 text-slate-300'
            }`}
          >
            🛍️ Customer
          </button>
          <button
            type="button"
            onClick={() => update('role', 'artisan_unverified')}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all border ${
              isArtisanRole
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-transparent shadow'
                : 'bg-white/[0.04] border-white/10 text-slate-300'
            }`}
          >
            🧑‍🎨 Local Artisan
          </button>
        </div>

        {/* Auth Method Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.05] border border-white/10 rounded-full mb-6">
          <button
            type="button"
            onClick={() => {
              setSignupMode('otp');
              setOtpSent(false);
            }}
            className={`py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              signupMode === 'otp'
                ? 'bg-white/[0.14] text-amber-300 border border-orange-400/30'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Smartphone size={14} /> Mobile OTP (Recommended)
          </button>
          <button
            type="button"
            onClick={() => setSignupMode('email')}
            className={`py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              signupMode === 'email'
                ? 'bg-white/[0.14] text-amber-300 border border-orange-400/30'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mail size={14} /> Email & Password
          </button>
        </div>

        {signupMode === 'otp' ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="input-field"
                required
              />
              <div className="flex">
                <span className="inline-flex items-center px-3.5 bg-white/[0.08] border border-r-0 border-white/[0.15] rounded-l-xl text-sm text-amber-300 font-semibold">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="10-Digit Mobile Number *"
                  value={form.phone}
                  onChange={(e) => update('phone', sanitizeDigits(e.target.value).slice(0, 10))}
                  className="input-field rounded-l-none"
                  required
                />
              </div>

              {isArtisanRole && (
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
                  <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/25 p-3 rounded-xl">
                    🪪 Next step: Complete Aadhaar Sandbox verification and upload your craft proof for admin approval.
                  </p>
                </>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending OTP...' : 'Send Mobile OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtpSignup} className="space-y-4">
              <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-xl p-3">
                OTP sent to <strong>+91-{form.phone}</strong>. Sandbox Test OTP:{' '}
                <strong>{sandboxHint || '123456'}</strong>
              </div>
              <input
                type="text"
                maxLength={6}
                placeholder="Enter 6-Digit OTP (123456)"
                value={otp}
                onChange={(e) => setOtp(sanitizeDigits(e.target.value).slice(0, 6))}
                className="input-field text-center tracking-[0.35em] font-mono text-lg"
                required
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp('');
                  }}
                  className="btn-secondary text-sm py-2.5 px-4"
                >
                  Back
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Verifying...' : 'Verify & Create Account'}
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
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
              maxLength={10}
              placeholder="10-Digit Mobile Number *"
              value={form.phone}
              onChange={(e) => update('phone', sanitizeDigits(e.target.value).slice(0, 10))}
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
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

            {isArtisanRole && (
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
                <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/25 p-3 rounded-xl">
                  🪪 Next step: Complete Aadhaar Sandbox verification and upload your craft proof for admin approval.
                </p>
              </>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-slate-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-amber-300 font-semibold hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
