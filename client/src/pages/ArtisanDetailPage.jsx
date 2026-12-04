// pages/ArtisanDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, ArrowLeft, Phone, Mail } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ArtisanDetailPage() {
  const { id } = useParams();
  const [artisan, setArtisan] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/artisans/${id}`)
      .then(res => { setArtisan(res.data.artisan); setProducts(res.data.products); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!artisan) return <div className="text-center py-20 text-gray-500">Artisan not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/artisans" className="text-sm text-gray-500 hover:text-terracotta flex items-center gap-1 mb-6">
        <ArrowLeft size={16} /> All Artisans
      </Link>

      <div className="card p-8 mb-10">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-terracotta to-gold flex items-center justify-center text-white text-4xl font-display font-bold flex-shrink-0">
            {artisan.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-display font-bold text-forest">{artisan.name}</h1>
            <p className="text-lg text-terracotta font-semibold">{artisan.craftType}</p>
            <p className="text-gray-500 flex items-center gap-1 mt-1"><MapPin size={16} /> {artisan.location}</p>
            {artisan.bio && <p className="text-gray-600 mt-4 leading-relaxed">{artisan.bio}</p>}
          </div>
        </div>
      </div>

      <h2 className="section-title">Products by {artisan.name}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
        {products.map(p => <ProductCard key={p._id} product={{...p, artisanId: artisan}} />)}
      </div>
      {products.length === 0 && <p className="text-gray-400 text-center py-10">No products listed yet.</p>}
    </div>
  );
}
