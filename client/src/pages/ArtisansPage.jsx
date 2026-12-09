// pages/ArtisansPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import VerifiedArtisanBadge from '../components/VerifiedArtisanBadge';

export default function ArtisansPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/artisans')
      .then((res) => setArtisans(res.data.artisans || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading artisans..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="mb-10">
        <span className="badge bg-white/[0.08] border border-orange-400/35 text-amber-300 mb-3 inline-block">
          Artisan Directory
        </span>
        <h1 className="section-title">Meet Our Artisans</h1>
        <p className="text-slate-400 text-lg">The skilled hands preserving India&apos;s craft heritage</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {artisans.map((a) => (
          <Link key={a._id} to={`/artisans/${a._id}`} className="card p-6 group hover:-translate-y-1.5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center text-white text-2xl font-display font-bold shadow-[0_8px_20px_rgba(249,115,22,0.3)] flex-shrink-0">
                {a.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-white text-lg truncate group-hover:text-amber-300 transition-colors">
                  {a.name}
                </h3>
                <p className="text-sm text-orange-300 font-medium truncate mb-1">{a.craftType}</p>
                {a.role === 'artisan_verified' && <VerifiedArtisanBadge />}
              </div>
            </div>
            <p className="text-sm text-slate-400 flex items-center gap-1.5 mb-3">
              <MapPin size={14} className="text-orange-400 flex-shrink-0" /> {a.location}
            </p>
            <p className="text-sm text-slate-300 line-clamp-3 mb-5 leading-relaxed">{a.bio}</p>
            <div className="flex justify-between items-center text-sm pt-3 border-t border-white/[0.08]">
              <span className="text-slate-400">{a.productCount || 0} crafts</span>
              <span className="accent-gradient-text font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                View Profile <ArrowRight size={14} className="text-orange-400" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {artisans.length === 0 && (
        <div className="glass text-center text-slate-400 py-20">No artisans registered yet.</div>
      )}
    </div>
  );
}
