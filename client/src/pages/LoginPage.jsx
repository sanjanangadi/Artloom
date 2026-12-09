// pages/LoginPage.jsx
// Supports both Step A Mobile OTP Login/Signup and Email + Password Login

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Eye, EyeOff, Smartphone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { sanitizeDigits } from '../utils/verhoeff';

export default function LoginPage() {
  const [authMode, setAuthMode] = useState('otp'); // 'otp' | 'email'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  // Mobile OTP state
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpRole, setOtpRole] = useState('artisan_unverified');
  const [name, setName] = useState('');
  const [sandboxHint, setSandboxHint] = useState('');

  const [loading, setLoading] = useState(false);
  const { login, sendMobileOtp, verifyMobileOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectUser = (user) => {
    const from = location.state?.from?.pathname;
    if (from) return navigate(from);
    if (user.role === 'admin') return navigate('/dashboard/admin');
    if (user.role === 'artisan_unverified') return navigate('/onboarding/artisan');
    if (user.role === 'artisan_verified') return navigate('/dashboard/artisan');
    return navigate('/dashboard/customer');
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill in all fields.');
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      redirectUser(user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const digits = sanitizeDigits(phone);
    if (digits.length !== 10) return toast.error('Enter a valid 10-digit mobile number.');
    setLoading(true);
    try {
      const data = await sendMobileOtp(digits);
      setOtpSent(true);
      setIsNewUser(Boolean(data.isNewUser));
      setSandboxHint(data.sandboxOtp || '123456');
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user, message } = await verifyMobileOtp({
        phone: sanitizeDigits(phone),
        otp,
        ...(isNewUser ? { role: otpRole, name: name.trim() || undefined } : {}),
      });
      toast.success(message);
      redirectUser(user);
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setAuthMode('email');
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
      <div className="card w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-orange-500/15 border border-orange-400/30 mb-4">
            <LogIn size={26} className="text-amber-300" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Welcome to ARTLOOM</h1>
          <p className="text-slate-400 text-sm mt-1">Sign in with Mobile OTP or Email</p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-white/[0.05] border border-white/10 rounded-full mb-6">
          <button
            type="button"
            onClick={() => setAuthMode('otp')}
            className={`py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              authMode === 'otp'
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Smartphone size={14} /> Mobile OTP
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('email')}
            className={`py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              authMode === 'email'
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mail size={14} /> Email & Password
          </button>
        </div>

        {authMode === 'otp' ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Mobile Number (10 digits)
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3.5 bg-white/[0.08] border border-r-0 border-white/[0.15] rounded-l-xl text-sm text-amber-300 font-semibold">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(sanitizeDigits(e.target.value).slice(0, 10))}
                    className="input-field rounded-l-none"
                    placeholder="9876543210"
                    required
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending OTP...' : 'Send Mobile OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-xl p-3">
                OTP sent to <strong>+91-{phone}</strong>. Sandbox Test OTP:{' '}
                <strong>{sandboxHint || '123456'}</strong>
              </div>

              {isNewUser && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      New Account Role
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setOtpRole('customer')}
                        className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                          otpRole === 'customer'
                            ? 'bg-orange-500/20 border-orange-400 text-amber-200'
                            : 'bg-white/[0.04] border-white/10 text-slate-300'
                        }`}
                      >
                        🛍️ Customer
                      </button>
                      <button
                        type="button"
                        onClick={() => setOtpRole('artisan_unverified')}
                        className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                          otpRole === 'artisan_unverified'
                            ? 'bg-orange-500/20 border-orange-400 text-amber-200'
                            : 'bg-white/[0.04] border-white/10 text-slate-300'
                        }`}
                      >
                        🧑‍🎨 Local Artisan
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Your Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field"
                  />
                </>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">6-Digit OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(sanitizeDigits(e.target.value).slice(0, 6))}
                  className="input-field text-center tracking-[0.35em] font-mono text-lg"
                  placeholder="123456"
                  required
                />
              </div>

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
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-12"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>
        )}

        {/* Demo quick-fill */}
        <div className="mt-6 p-4 rounded-xl bg-white/[0.04] border border-white/10">
          <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-2.5">
            Seeded Demo Accounts (Quick Fill)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('customer@artloom.com', 'Customer@123')}
              className="text-xs py-1.5 px-2 rounded-lg bg-white/[0.06] hover:bg-orange-500/30 border border-white/10 font-semibold text-slate-200 transition-colors"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ramesh@artloom.com', 'Artisan@123')}
              className="text-xs py-1.5 px-2 rounded-lg bg-white/[0.06] hover:bg-orange-500/30 border border-white/10 font-semibold text-slate-200 transition-colors"
            >
              Verified Artisan
            </button>
            <button
              type="button"
              onClick={() => fillDemo('kaveri@artloom.com', 'Artisan@123')}
              className="text-xs py-1.5 px-2 rounded-lg bg-white/[0.06] hover:bg-orange-500/30 border border-white/10 font-semibold text-slate-200 transition-colors"
            >
              Pending Artisan
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@artloom.com', 'Admin@123')}
              className="text-xs py-1.5 px-2 rounded-lg bg-white/[0.06] hover:bg-emerald-500/30 border border-white/10 font-semibold text-slate-200 transition-colors"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-400 mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-amber-300 font-semibold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
