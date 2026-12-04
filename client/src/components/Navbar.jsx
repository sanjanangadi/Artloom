// components/Navbar.jsx
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Globe, User, Heart } from 'lucide-react';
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
    if (user.role === 'artisan') return '/dashboard/artisan';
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
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-beige shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Circular ARTLOOM Logo */}
          <Link to="/" className="flex items-center">
            <ArtloomLogo size={40} />
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-semibold transition-colors hover:text-terracotta ${
                  location.pathname === link.to ? 'text-terracotta' : 'text-forest/80'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <div className="relative hidden sm:flex items-center gap-1 bg-beige/60 px-2.5 py-1 rounded-full">
              <Globe size={14} className="text-forest/70" />
              <select
                aria-label="Language selector"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="text-xs font-semibold bg-transparent border-none text-forest cursor-pointer focus:outline-none"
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
                  className="hidden sm:inline-flex p-2 text-forest hover:text-terracotta transition-colors"
                >
                  <Heart size={20} />
                </Link>
                <button
                  onClick={openCart}
                  title="Shopping Cart"
                  className="relative p-2 text-forest hover:text-terracotta transition-colors"
                >
                  <ShoppingCart size={22} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-terracotta text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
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
                  className="flex items-center gap-2 bg-beige px-3 py-1.5 rounded-full text-sm font-semibold text-forest hover:bg-beige-dark transition-colors"
                >
                  <User size={16} />
                  <span className="hidden sm:block max-w-24 truncate">{user.name.split(' ')[0]}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-beige z-50 overflow-hidden">
                    <div className="px-4 py-2.5 bg-beige/40 border-b border-beige">
                      <p className="text-xs font-bold text-forest truncate">{user.name}</p>
                      <p className="text-[11px] uppercase tracking-wider text-terracotta font-semibold">{user.role}</p>
                    </div>
                    <Link
                      to={getDashboardLink()}
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-3 text-sm text-forest hover:bg-beige transition-colors font-medium"
                    >
                      {t.dashboard}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                    >
                      {t.logout}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex gap-2">
                <Link to="/login" className="btn-secondary text-sm py-2 px-4">{t.login}</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">{t.register}</Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 text-forest"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-beige space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2 text-forest hover:text-terracotta font-medium"
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <Link
                to="/register?role=artisan"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2 text-terracotta font-semibold"
              >
                {t.becomeArtisan}
              </Link>
            )}
            <div className="pt-2 border-t border-beige flex gap-2 px-4">
              {user ? (
                <>
                  <Link to={getDashboardLink()} onClick={() => setMobileOpen(false)} className="btn-secondary text-sm py-2">
                    {t.dashboard}
                  </Link>
                  <button onClick={handleLogout} className="text-red-600 text-sm font-medium px-3">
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
              <Globe size={14} className="text-forest/60" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="text-sm bg-transparent border border-beige-dark rounded px-2 py-1 text-forest focus:outline-none"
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
