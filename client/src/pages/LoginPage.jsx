// pages/LoginPage.jsx
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill in all fields.');
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      const from = location.state?.from?.pathname;
      if (from) navigate(from);
      else if (user.role === 'admin') navigate('/dashboard/admin');
      else if (user.role === 'artisan') navigate('/dashboard/artisan');
      else navigate('/dashboard/customer');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
      <div className="card w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-terracotta/10 mb-4">
            <LogIn size={28} className="text-terracotta" />
          </div>
          <h1 className="text-2xl font-display font-bold text-forest">Welcome Back</h1>
          <p className="text-gray-500 text-sm mt-1">Log in to your ARTLOOM account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-semibold text-forest block mb-1">Email</label>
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
            <label className="text-sm font-semibold text-forest block mb-1">Password</label>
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
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-forest"
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        {/* Demo quick-fill for Academic Presentation */}
        <div className="mt-6 p-4 rounded-xl bg-beige/60 border border-beige">
          <p className="text-xs font-bold text-forest uppercase tracking-wide mb-2">
            Seeded Demo Accounts (Quick Fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('customer@artloom.com', 'Customer@123')}
              className="text-xs py-1.5 px-2 rounded-lg bg-white hover:bg-terracotta hover:text-white font-semibold text-forest transition-colors shadow-sm"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ramesh@artloom.com', 'Artisan@123')}
              className="text-xs py-1.5 px-2 rounded-lg bg-white hover:bg-terracotta hover:text-white font-semibold text-forest transition-colors shadow-sm"
            >
              Artisan
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@artloom.com', 'Admin@123')}
              className="text-xs py-1.5 px-2 rounded-lg bg-white hover:bg-forest hover:text-white font-semibold text-forest transition-colors shadow-sm"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-terracotta font-semibold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
