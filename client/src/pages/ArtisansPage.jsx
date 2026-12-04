// pages/ArtisansPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ArtisansPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/artisans')
      .then(res => setArtisans(res.data.artisans))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading artisans..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="section-title">Meet Our Artisans</h1>
      <p className="section-subtitle">The skilled hands preserving India's craft heritage</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {artisans.map(a => (
          <Link key={a._id} to={`/artisans/${a._id}`} className="card p-6 group hover:scale-[1.02] transition-transform">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-terracotta to-gold flex items-center justify-center text-white text-2xl font-display font-bold">
                {a.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-display font-bold text-forest text-lg group-hover:text-terracotta transition-colors">{a.name}</h3>
                <p className="text-sm text-terracotta font-medium">{a.craftType}</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 flex items-center gap-1 mb-3">
              <MapPin size={14} className="text-terracotta" /> {a.location}
            </p>
            <p className="text-sm text-gray-600 line-clamp-3 mb-4">{a.bio}</p>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400">{a.productCount || 0} products</span>
              <span className="text-terracotta font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                View Profile <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {artisans.length === 0 && (
        <p className="text-center text-gray-400 py-20">No artisans registered yet.</p>
      )}
    </div>
  );
}
