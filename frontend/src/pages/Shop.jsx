import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { productsAPI } from '../utils/api';
import ProductCard from '../components/common/ProductCard';
import { ProductGridSkeleton } from '../components/common/LoadingScreen';
import { sortOptions, categories as catList } from '../utils/helpers';
import { FiFilter, FiX, FiGrid, FiList } from 'react-icons/fi';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const params = {
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'newest',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    page: parseInt(searchParams.get('page')) || 1,
    limit: 12,
  };

  useEffect(() => {
    setLoading(true);
    productsAPI.getAll(params).then((res) => {
      setProducts(res.data.products);
      setTotal(res.data.total);
      setPages(res.data.pages);
      setPage(res.data.page);
    }).catch(console.error).finally(() => setLoading(false));
  }, [searchParams.toString()]);

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    if (key !== 'page') newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const clearFilters = () => setSearchParams({});

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white">
              {params.search ? `Search: "${params.search}"` : params.category || 'All Products'}
            </h1>
            <p className="text-sm text-dark-400 mt-1">{total} products found</p>
          </div>
          <div className="flex items-center gap-3">
            <select value={params.sort} onChange={(e) => updateParam('sort', e.target.value)} className="input-field !py-2 !w-auto text-sm">
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden p-2.5 border border-dark-200 dark:border-dark-700 rounded-xl hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors">
              {showFilters ? <FiX size={18} /> : <FiFilter size={18} />}
            </button>
          </div>
        </div>
        <div className="flex gap-8">
          <aside className={`lg:block w-64 shrink-0 ${showFilters ? 'block' : 'hidden'}`}>
            <div className="glass-card p-6 space-y-6 sticky top-24">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-dark-900 dark:text-white">Filters</h3>
                <button onClick={clearFilters} className="text-xs text-primary-600 hover:underline">Clear all</button>
              </div>
              <div>
                <h4 className="text-sm font-medium text-dark-700 dark:text-dark-200 mb-3">Category</h4>
                <div className="space-y-2">
                  {catList.map((cat) => (
                    <button key={cat.name} onClick={() => updateParam('category', params.category === cat.name ? '' : cat.name)} className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${params.category === cat.name ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium' : 'text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800'}`}>
                      {cat.icon} {cat.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-dark-700 dark:text-dark-200 mb-3">Price Range</h4>
                <div className="flex items-center gap-2">
                  <input type="number" placeholder="Min" value={params.minPrice} onChange={(e) => updateParam('minPrice', e.target.value)} className="input-field !py-2 text-sm" />
                  <span className="text-dark-400">-</span>
                  <input type="number" placeholder="Max" value={params.maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value)} className="input-field !py-2 text-sm" />
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Under ₹999', min: '', max: '999' },
                  { label: '₹1,000 - ₹2,499', min: '1000', max: '2499' },
                  { label: '₹2,500 - ₹4,999', min: '2500', max: '4999' },
                  { label: '₹5,000+', min: '5000', max: '' },
                ].map((range) => (
                  <button key={range.label} onClick={() => { updateParam('minPrice', range.min); updateParam('maxPrice', range.max); }} className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${params.minPrice === range.min && params.maxPrice === range.max ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium' : 'text-dark-600 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800'}`}>
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
          <div className="flex-1">
            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-dark-400 text-lg">No products found</p>
                <button onClick={clearFilters} className="btn-primary mt-4">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="product-grid">
                  {products.map((product, i) => (
                    <ProductCard key={product._id} product={product} index={i} />
                  ))}
                </div>
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    {Array.from({ length: pages }, (_, i) => (
                      <button key={i} onClick={() => updateParam('page', String(i + 1))} className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${page === i + 1 ? 'bg-primary-500 text-white shadow-lg' : 'bg-dark-50 dark:bg-dark-800 text-dark-600 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-700'}`}>
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
