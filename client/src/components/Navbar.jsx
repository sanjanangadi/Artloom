// components/Navbar.jsx
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Globe, User, Heart, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLang } from '../context/LangContext';
import { SUPPORTED_LANGUAGES } from '../i18n';
import ArtloomLogo from './ArtloomLogo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, openCart } = useCart();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
    setMobileOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/dashboard/admin';
    if (['artisan_unverified', 'artisan_verified'].includes(user.role)) return '/dashboard/artisan';
    return '/dashboard/customer';
  };

  const navLinks = [
    { label: t.home, to: '/' },
    { label: t.explore, to: '/explore' },
    { label: t.artisans, to: '/artisans' },
    { label: t.about, to: '/about' },
    { label: t.contact, to: '/contact' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#060919]/75 backdrop-blur-2xl border-b border-white/[0.1] shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Circular ARTLOOM Logo */}
          <Link to="/" className="flex items-center">
            <ArtloomLogo size={40} />
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] rounded-full px-2 py-1 backdrop-blur-md">
            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.35)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2.5">
            {/* Language Selector */}
            <div className="relative hidden sm:flex items-center gap-1.5 bg-white/[0.06] border border-white/[0.12] px-3 py-1.5 rounded-full backdrop-blur-md">
              <Globe size={14} className="text-amber-300" />
              <select
                aria-label="Language selector"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="text-xs font-semibold bg-transparent border-none text-slate-100 cursor-pointer focus:outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Customer Cart & Wishlist */}
            {user?.role === 'customer' && (
              <>
                <Link
                  to="/dashboard/customer?tab=wishlist"
                  title="Wishlist"
                  className="hidden sm:inline-flex p-2 rounded-full text-slate-200 hover:text-rose-400 hover:bg-white/[0.08] transition-colors"
                >
                  <Heart size={20} />
                </Link>
                <button
                  onClick={openCart}
                  title="Shopping Cart"
                  className="relative p-2 rounded-full text-slate-200 hover:text-amber-300 hover:bg-white/[0.08] transition-colors"
                >
                  <ShoppingCart size={20} />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[11px] w-5 h-5 rounded-full flex items-center justify-center font-bold shadow">
                      {cartCount}
                    </span>
                  )}
                </button>
              </>
            )}

            {/* Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 bg-white/[0.08] border border-white/[0.15] px-3.5 py-1.5 rounded-full text-sm font-semibold text-white hover:bg-white/[0.14] transition-colors backdrop-blur-md"
                >
                  <User size={15} className="text-amber-300" />
                  <span className="hidden sm:block max-w-24 truncate">{user.name.split(' ')[0]}</span>
                  {user.role === 'artisan_verified' && (
                    <ShieldCheck size={14} className="text-emerald-400 hidden sm:block" title="Verified Local Artisan" />
                  )}
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 glass-strong z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-white/[0.04] border-b border-white/[0.1]">
                      <p className="text-xs font-bold text-white truncate">{user.name}</p>
                      <p className="text-[11px] uppercase tracking-wider accent-gradient-text font-semibold mt-0.5">
                        {user.role.replace('_', ' ')}
                      </p>
                    </div>
                    {user.role === 'artisan_unverified' && (
                      <Link
                        to="/onboarding/artisan"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2.5 text-xs text-amber-300 hover:bg-white/[0.08] transition-colors font-semibold border-b border-white/[0.08]"
                      >
                        Complete Verification →
                      </Link>
                    )}
                    <Link
                      to={getDashboardLink()}
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-3 text-sm text-slate-200 hover:bg-white/[0.08] hover:text-white transition-colors font-medium"
                    >
                      {t.dashboard}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors font-medium"
                    >
                      {t.logout}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex gap-2">
                <Link to="/login" className="btn-secondary text-sm py-2 px-4">
                  {t.login}
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">
                  {t.register}
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-full text-slate-200 hover:bg-white/[0.08]"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-white/[0.1] space-y-2 animate-fade-up">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-gradient-to-r from-amber-500/20 to-rose-500/20 text-amber-300 border border-orange-400/30'
                    : 'text-slate-200 hover:bg-white/[0.06]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <Link
                to="/register?role=artisan"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2 accent-gradient-text font-semibold"
              >
                {t.becomeArtisan}
              </Link>
            )}
            {user?.role === 'artisan_unverified' && (
              <Link
                to="/onboarding/artisan"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2 text-amber-300 font-semibold text-sm"
              >
                Complete Verification →
              </Link>
            )}
            <div className="pt-3 border-t border-white/[0.1] flex gap-2 px-4">
              {user ? (
                <>
                  <Link
                    to={getDashboardLink()}
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary text-sm py-2"
                  >
                    {t.dashboard}
                  </Link>
                  <button onClick={handleLogout} className="text-rose-400 text-sm font-medium px-3">
                    {t.logout}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary text-sm py-2">
                    {t.login}
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-sm py-2">
                    {t.register}
                  </Link>
                </>
              )}
            </div>
            <div className="px-4 flex items-center gap-2 pt-2">
              <Globe size={14} className="text-amber-300" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="text-sm bg-white/[0.06] border border-white/15 rounded-lg px-2.5 py-1 text-slate-100 focus:outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
