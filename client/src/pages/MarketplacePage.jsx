// pages/MarketplacePage.jsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

const FALLBACK_CATEGORIES = [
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

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        if (res.data.categories?.length > 0) {
          setCategories(res.data.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'All') params.set('category', category);
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.data.products || []);
        setPagination(res.data.pagination || { total: 0, page: 1, pages: 1 });
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [search, category, sort, page]);

  const updateFilter = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value && value !== 'All') p.set(key, String(value));
    else p.delete(key);
    if (key !== 'page') p.set('page', '1');
    setSearchParams(p);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('search', searchInput.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="mb-8">
        <span className="badge bg-white/[0.08] border border-orange-400/35 text-amber-300 mb-3 inline-block">
          Curated Marketplace
        </span>
        <h1 className="section-title">Explore Crafts</h1>
        <p className="text-slate-400 text-lg">Discover authentic handmade products from Indian artisans</p>
      </div>

      {/* Glass Filters */}
      <form onSubmit={handleSearchSubmit} className="glass p-4 flex flex-col md:flex-row gap-3 mb-8">
        <div className="relative flex-1 flex">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by craft, category, or region..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="input-field pl-11 rounded-r-none border-r-0"
            />
          </div>
          <button type="submit" className="btn-primary rounded-l-none px-5">
            Search
          </button>
        </div>

        <select
          value={category || 'All'}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="input-field md:w-60"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => updateFilter('sort', e.target.value)}
          className="input-field md:w-48"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </form>

      {/* Active filters */}
      {(search || (category && category !== 'All')) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {search && (
            <span className="badge bg-orange-500/20 border border-orange-400/40 text-amber-200 flex items-center gap-1.5 px-3 py-1">
              Search: &ldquo;{search}&rdquo;
              <button onClick={() => updateFilter('search', '')} aria-label="Clear search">
                <X size={14} />
              </button>
            </span>
          )}
          {category && category !== 'All' && (
            <span className="badge bg-white/[0.08] border border-white/20 text-slate-100 flex items-center gap-1.5 px-3 py-1">
              {category}
              <button onClick={() => updateFilter('category', '')} aria-label="Clear category">
                <X size={14} />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <p className="text-sm text-slate-400 mb-5">
            {pagination.total} product{pagination.total !== 1 ? 's' : ''} found
          </p>
          {products.length === 0 ? (
            <div className="glass text-center py-20 text-slate-400">
              <p className="text-5xl mb-4">🔍</p>
              <p className="text-lg font-medium text-white">No products found</p>
              <p className="text-sm mt-1">Try adjusting your search or category filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => updateFilter('page', p)}
                  className={`w-10 h-10 rounded-full font-semibold text-sm transition-all ${
                    p === pagination.page
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow'
                      : 'bg-white/[0.07] border border-white/15 text-slate-200 hover:bg-white/[0.15]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
