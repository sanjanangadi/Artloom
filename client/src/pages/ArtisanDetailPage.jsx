// pages/ArtisanDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import VerifiedArtisanBadge from '../components/VerifiedArtisanBadge';

export default function ArtisanDetailPage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/artisans/${id}`)
      .then((res) => {
        setArtisan(res.data.artisan);
        setProducts(res.data.products || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!artisan) return <div className="text-center py-20 text-slate-400">Artisan not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-up">
      <Link
        to="/artisans"
        className="text-sm text-slate-400 hover:text-amber-300 inline-flex items-center gap-1.5 mb-6 transition-colors"
      >
        <ArrowLeft size={16} /> All Artisans
      </Link>

      <div className="glass p-8 mb-12">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center text-white text-4xl font-display font-bold flex-shrink-0 shadow-[0_10px_28px_rgba(249,115,22,0.35)]">
            {artisan.name.charAt(0)}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-display font-bold text-white">{artisan.name}</h1>
              {artisan.role === 'artisan_verified' && <VerifiedArtisanBadge size="lg" />}
            </div>
            <p className="text-lg accent-gradient-text font-semibold mt-0.5">{artisan.craftType}</p>
            <p className="text-slate-400 flex items-center gap-1.5 mt-1.5 text-sm">
              <MapPin size={15} className="text-orange-400" /> {artisan.location}
            </p>
            {artisan.bio && <p className="text-slate-300 mt-4 leading-relaxed max-w-3xl">{artisan.bio}</p>}
          </div>
        </div>
      </div>

      <h2 className="section-title mb-6">Crafts by {artisan.name}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((p) => (
          <ProductCard key={p._id} product={{ ...p, artisanId: artisan }} />
        ))}
      </div>
      {products.length === 0 && <p className="text-slate-400 text-center py-10">No products listed yet.</p>}
    </div>
  );
}
