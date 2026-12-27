import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { Search, ShoppingCart, CheckCircle2, Laptop, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import SafeImage from '../../components/SafeImage';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'All');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    let url = `/products?category=${encodeURIComponent(selectedCategory)}&brand=${encodeURIComponent(selectedBrand)}`;
    if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;

    api
      .get(url)
      .then(res => {
        const data = [...res.data];
        if (sortBy === 'price-low') {
          data.sort((a, b) => (a.discountPrice || a.regularPrice) - (b.discountPrice || b.regularPrice));
        } else if (sortBy === 'price-high') {
          data.sort((a, b) => (b.discountPrice || b.regularPrice) - (a.discountPrice || a.regularPrice));
        }
        setProducts(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedBrand, searchQuery, sortBy]);

  const brands = ['All', 'Dell', 'HP', 'Epson', 'Hikvision', 'TP-Link', 'APC'];

  const handleAddToCart = (prod) => {
    addToCart(prod);
    setToast(`Added "${prod.name}" to cart`);
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="bg-white text-slate-900 min-h-screen py-10">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-lg shadow-xl flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Page Header */}
        <div className="border-b border-slate-200 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">Hardware Catalog</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">Computer & Electronics Store</h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative flex-grow sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search model, brand, spec..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-700"
              />
            </div>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:border-blue-700"
            >
              <option value="newest">Sort: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Left Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-blue-700" />
                  <span>Categories</span>
                </h3>
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory('All')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedCategory === 'All'
                        ? 'bg-blue-700 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map(c => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCategory(c.name)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedCategory === c.name
                          ? 'bg-blue-700 text-white font-semibold'
                          : 'text-slate-700 hover:bg-slate-200/60'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">Brands</h3>
                <div className="flex flex-wrap gap-1.5">
                  {brands.map(b => (
                    <button
                      key={b}
                      onClick={() => setSelectedBrand(b)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        selectedBrand === b
                          ? 'bg-blue-700 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Product Catalog Grid */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3].map(n => (
                  <div key={n} className="bg-slate-50 border border-slate-200 rounded-xl h-80 animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-12 text-center">
                <Laptop className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-900">No Matching Hardware Found</h3>
                <p className="text-sm text-slate-500 mt-1 mb-4">Adjust your category, brand filter, or search query.</p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedBrand('All');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map(prod => (
                  <div
                    key={prod.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden card-lift flex flex-col justify-between"
                  >
                    <div>
                      <Link
                        to={`/products/${prod.id}`}
                        className="block aspect-[4/3] bg-slate-50 border-b border-slate-100 overflow-hidden"
                      >
                        <SafeImage
                          src={prod.images?.[0]}
                          alt={prod.name}
                          fallbackLabel={prod.brand}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </Link>
                      <div className="p-5 space-y-2">
                        <div className="text-xs text-slate-500 flex items-center gap-1.5">
                          <span className="font-semibold text-blue-700 uppercase">{prod.brand}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{prod.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={prod.stockQuantity > 0 ? 'text-emerald-700 font-medium' : 'text-rose-600 font-medium'}>
                            {prod.stockQuantity > 0 ? `${prod.stockQuantity} left` : 'Out'}
                          </span>
                        </div>
                        <Link
                          to={`/products/${prod.id}`}
                          className="block font-semibold text-slate-900 text-base hover:text-blue-700 transition-colors line-clamp-2 leading-snug"
                        >
                          {prod.name}
                        </Link>
                        <p className="text-xs text-slate-600 line-clamp-2">{prod.description}</p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        {prod.regularPrice > prod.discountPrice && (
                          <div className="text-xs text-slate-400 line-through tabular-nums">
                            NPR {prod.regularPrice?.toLocaleString()}
                          </div>
                        )}
                        <div className="text-base font-bold text-slate-950 tabular-nums">
                          NPR {(prod.discountPrice || prod.regularPrice)?.toLocaleString()}
                        </div>
                      </div>
                      <button
                        onClick={() => handleAddToCart(prod)}
                        disabled={prod.stockQuantity <= 0}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
