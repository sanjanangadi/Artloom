// pages/HomePage.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Shield, Truck, Heart, Star, Sparkles } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useLang } from '../context/LangContext';

const FALLBACK_CATEGORIES = [
  { name: 'Madhubani Paintings', icon: '🎨', regionHighlight: 'Mithila, Bihar' },
  { name: 'Warli Art', icon: '🖌️', regionHighlight: 'Maharashtra' },
  { name: 'Pattachitra', icon: '📜', regionHighlight: 'Odisha' },
  { name: 'Blue Pottery', icon: '🏺', regionHighlight: 'Jaipur, Rajasthan' },
  { name: 'Traditional Textiles', icon: '🧵', regionHighlight: 'Tamil Nadu & Gujarat' },
  { name: 'Wooden Handicrafts', icon: '🪵', regionHighlight: 'Channapatna, Karnataka' },
  { name: 'Jewellery', icon: '💍', regionHighlight: 'Bastar & South India' },
  { name: 'Bamboo Crafts', icon: '🎋', regionHighlight: 'Assam & Tripura' },
];

const testimonials = [
  {
    name: 'Anjali Verma',
    text: 'The Madhubani painting I ordered is breathtaking. You can feel the care and heritage the artist poured into every brushstroke.',
    location: 'Delhi',
  },
  {
    name: 'Rahul Menon',
    text: 'Bought a Channapatna lacquerware toy set for my daughter. Safe, vibrant, and supports Karnataka craftspeople directly!',
    location: 'Bengaluru',
  },
  {
    name: 'Meera Patel',
    text: 'The Kutch embroidered bag is gorgeous! Exceptional handmade quality and transparent artisan stories.',
    location: 'Mumbai',
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { t } = useLang();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/products?featured=true&limit=4').catch(() => ({ data: { products: [] } })),
      api.get('/products?sort=newest&limit=4').catch(() => ({ data: { products: [] } })),
      api.get('/categories').catch(() => ({ data: { categories: [] } })),
      api.get('/artisans').catch(() => ({ data: { artisans: [] } })),
    ])
      .then(([featRes, recRes, catRes, artRes]) => {
        setFeatured(featRes.data.products || []);
        setRecent(recRes.data.products || []);
        if (catRes.data.categories?.length > 0) {
          setCategories(catRes.data.categories.slice(0, 8));
        }
        setArtisans(artRes.data.artisans?.slice(0, 4) || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/explore?search=${encodeURIComponent(search.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="animate-fade-up">
      {/* ═══ Hero Section ═══ */}
      <section className="relative hero-pattern border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 badge bg-white/[0.08] border border-orange-400/35 text-amber-300 mb-5 text-xs sm:text-sm px-4 py-1.5">
                <Sparkles size={14} className="text-orange-400" /> {t.heroBadge}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white leading-tight mb-5">
                {t.heroTitle}
                <br />
                <span className="accent-gradient-text">{t.heroSubtitle}</span>
              </h1>
              <p className="text-slate-300 text-lg mb-8 leading-relaxed max-w-lg">{t.heroDesc}</p>

              {/* Search bar */}
              <form onSubmit={handleSearch} className="flex max-w-lg mb-7">
                <div className="relative flex-1">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t.search}
                    className="input-field pl-11 rounded-r-none border-r-0"
                  />
                </div>
                <button type="submit" className="btn-primary rounded-l-none px-6">
                  Search
                </button>
              </form>

              <div className="flex flex-wrap gap-3">
                <Link to="/explore" className="btn-primary flex items-center gap-2">
                  {t.explore} <ArrowRight size={18} />
                </Link>
                <Link to="/register?role=artisan" className="btn-secondary">
                  {t.becomeArtisan}
                </Link>
              </div>
            </div>

            <div className="relative hidden md:block">
              <div className="glass p-2.5 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
                <div className="rounded-2xl overflow-hidden">
                  <img
                    src="/images/hero-craft.jpg"
                    alt="Authentic Indian handicrafts"
                    className="w-full h-[420px] object-cover hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      e.target.src = '/images/pottery-jaipur.jpg';
                    }}
                  />
                </div>
              </div>
              <div className="absolute -bottom-5 -left-5 glass-strong px-5 py-3.5 rounded-2xl">
                <p className="text-sm font-bold text-white">Direct from Indian Artisans</p>
                <p className="text-xs accent-gradient-text font-semibold mt-0.5">{t.tagline}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Explore Handmade Collections (Featured) ═══ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">{t.featured}</h2>
          <p className="section-subtitle">Curated handmade treasures from India&apos;s traditional craft clusters</p>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
        {!loading && featured.length === 0 && (
          <div className="glass p-8 text-center text-slate-400">
            No featured crafts found yet. Connect MongoDB and run <code className="text-amber-300">npm run seed</code> to load demo data.
          </div>
        )}
        <div className="text-center mt-10">
          <Link to="/explore" className="btn-secondary inline-flex items-center gap-2">
            {t.viewAllCrafts} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ═══ Popular Craft Categories ═══ */}
      <section className="py-16 border-y border-white/[0.08] bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">{t.popularCategories}</h2>
            <p className="section-subtitle">Explore India&apos;s living craft heritage by tradition</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id || cat.name}
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="card p-6 text-center hover:-translate-y-1.5 group"
              >
                <span className="text-4xl block mb-3 group-hover:scale-110 transition-transform">{cat.icon || '🎨'}</span>
                <p className="font-semibold text-white text-sm group-hover:text-amber-300 transition-colors">
                  {cat.name}
                </p>
                {cat.regionHighlight && (
                  <p className="text-xs text-slate-400 mt-1">{cat.regionHighlight}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Recently Added Products ═══ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <h2 className="section-title">{t.recentProducts}</h2>
            <p className="text-slate-400">Freshly crafted additions from artisan workshops</p>
          </div>
          <Link to="/explore?sort=newest" className="accent-gradient-text font-semibold text-sm hover:underline flex items-center gap-1">
            Browse all recent <ArrowRight size={15} className="text-orange-400" />
          </Link>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recent.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* ═══ Featured Artisans ═══ */}
      <section className="py-16 border-y border-white/[0.08] bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">{t.meetArtisans}</h2>
            <p className="section-subtitle">The skilled hands preserving cultural heritage</p>
          </div>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {artisans.map((a) => (
                <Link key={a._id} to={`/artisans/${a._id}`} className="card p-6 text-center group hover:-translate-y-1.5">
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center text-white text-2xl font-display font-bold mb-4 shadow-[0_8px_24px_rgba(249,115,22,0.35)]">
                    {a.name.charAt(0)}
                  </div>
                  <h3 className="font-display font-semibold text-white group-hover:text-amber-300 transition-colors">
                    {a.name}
                  </h3>
                  <p className="text-sm text-orange-300 font-medium mt-0.5">{a.craftType}</p>
                  <p className="text-xs text-slate-400 mt-1">📍 {a.location}</p>
                  <p className="text-xs text-slate-400 mt-2">{a.productCount || 0} crafts listed</p>
                </Link>
              ))}
            </div>
          )}
          <div className="text-center mt-10">
            <Link to="/artisans" className="btn-secondary inline-flex items-center gap-2">
              {t.meetAllArtisans} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ About Artloom Summary ═══ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass p-8 md:p-12 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="badge bg-white/[0.08] border border-orange-400/35 text-amber-300 mb-3 inline-block">
              Community Mission
            </span>
            <h2 className="section-title">{t.aboutSectionTitle}</h2>
            <p className="text-slate-300 leading-relaxed mb-6">
              ARTLOOM is a community-based digital platform built to empower local and rural Indian artisans. By removing
              intermediaries and offering multilingual accessibility, we help traditional craftspeople showcase heritage art
              at fair prices while preserving cultural identity.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary inline-flex items-center gap-2">
                Read Our Story <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="btn-secondary">
                {t.contactUs}
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { title: '11+ Art Forms', sub: 'Madhubani, Warli, Blue Pottery & more' },
              { title: 'Zero Middlemen', sub: 'Direct artisan-to-customer reach' },
              { title: 'Multilingual UI', sub: 'English, ಕನ್ನಡ & हिंदी ready' },
              { title: 'Verified Makers', sub: 'Admin-reviewed artisan profiles' },
            ].map((b) => (
              <div key={b.title} className="bg-white/[0.05] border border-white/[0.1] rounded-2xl p-5 backdrop-blur-md">
                <p className="font-display font-bold accent-gradient-text text-base mb-1">{b.title}</p>
                <p className="text-xs text-slate-400">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Why Support Local Artisans? ═══ */}
      <section className="py-16 border-y border-white/[0.08] bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-center text-white mb-12">{t.whyChoose}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Shield size={28} />, title: 'Authentic Heritage', desc: 'Every piece is handmade by verified local artisans.' },
              { icon: <Heart size={28} />, title: 'Support Rural Families', desc: 'Purchases directly sustain craft communities across India.' },
              { icon: <Truck size={28} />, title: 'Pan-India Reach', desc: 'Connecting regional workshops to homes everywhere.' },
              { icon: <Star size={28} />, title: 'Affordable Craftsmanship', desc: 'Fair pricing without middleman markups.' },
            ].map((item) => (
              <div key={item.title} className="glass p-6 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-orange-400/30 text-amber-300 mb-4">
                  {item.icon}
                </div>
                <h3 className="font-display font-bold text-white text-lg mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Testimonials ═══ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">{t.testimonials}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <div key={item.name} className="card p-6">
              <div className="flex gap-1 text-amber-400 mb-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={16} fill="currentColor" />
                ))}
              </div>
              <p className="text-slate-300 text-sm italic mb-4 leading-relaxed">&ldquo;{item.text}&rdquo;</p>
              <p className="font-semibold text-white text-sm">{item.name}</p>
              <p className="text-xs text-slate-400">📍 {item.location}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
