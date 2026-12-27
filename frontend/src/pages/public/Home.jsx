import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import {
  ArrowRight,
  ShoppingCart,
  CheckCircle2,
  Search,
  ShieldCheck,
  Truck,
  Wrench,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import ClientOrganizationsCarousel from '../../components/ClientOrganizationsCarousel';
import ReviewsCarousel from '../../components/ReviewsCarousel';
import SafeImage from '../../components/SafeImage';
import { useCart } from '../../context/CartContext';

function sanitizeLink(href, fallback = '/products') {
  const s = String(href || '').trim();
  if (!s) return fallback;
  if (s.startsWith('/') || s.startsWith('https://') || s.startsWith('http://')) return s;
  return fallback;
}

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [cms, setCms] = useState({});
  const [heroSlides, setHeroSlides] = useState([]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const { addToCart } = useCart();
  const [toast, setToast] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
    api.get('/products?featured=true').then(res => setFeaturedProducts(res.data)).catch(console.error);
    api.get('/cms').then(res => setCms(res.data)).catch(console.error);
    api
      .get('/hero-slides?active=true')
      .then(res => {
        if (Array.isArray(res.data)) {
          setHeroSlides(res.data);
          setActiveSlideIdx(0);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIdx(prev => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[activeSlideIdx] || {
    eyebrow: 'Syangbo Suppliers · Phidim, Panchthar',
    title: cms.heroTitle || 'Authorized IT Hardware & Technical Services in Phidim',
    subtitle:
      cms.heroSubtitle ||
      'Genuine laptops, business desktops, EcoTank printers, CCTV surveillance, and certified workshop repair with real-time service tracking.',
    bannerImage: cms.bannerImage || '/src/assets/images/hero_tech_banner_1797951725000.jpg',
    primaryCtaLabel: 'Browse All Hardware',
    primaryCtaLink: '/products',
    secondaryCtaLabel: 'Book Repair Service',
    secondaryCtaLink: '/mechanical-service'
  };

  const handleAddToCart = (prod) => {
    addToCart(prod);
    setToast(`Added "${prod.name}" to cart`);
    setTimeout(() => setToast(''), 2500);
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  const brands = ['Dell', 'HP', 'Epson', 'Hikvision', 'TP-Link', 'APC'];

  return (
    <div className="bg-white text-slate-900">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-lg shadow-xl flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. Storefront Hero Showcase */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {activeSlide.eyebrow || 'Syangbo Suppliers · Phidim, Panchthar'}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-slate-950 tracking-tight leading-[1.15] text-balance">
              {activeSlide.title}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed max-w-xl">
              {activeSlide.subtitle}
            </p>

            {/* Quick Catalog Search Bar */}
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
              <div className="relative flex-grow">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search laptops, printers, CCTV, routers..."
                  className="w-full h-11 pl-10 pr-4 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-6 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Search Store
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-sm">
              <Link
                to={sanitizeLink(activeSlide.primaryCtaLink, '/products')}
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800"
              >
                <span>{activeSlide.primaryCtaLabel || 'Browse All Hardware'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <Link
                to={sanitizeLink(activeSlide.secondaryCtaLink, '/mechanical-service')}
                className="font-medium text-slate-700 hover:text-slate-950"
              >
                {activeSlide.secondaryCtaLabel || 'Book Repair Service'}
              </Link>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <Link
                to="/track"
                className="font-medium text-slate-700 hover:text-slate-950"
              >
                Track Repair Pickup
              </Link>
            </div>

            {heroSlides.length > 1 && (
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx(prev => (prev - 1 + heroSlides.length) % heroSlides.length)}
                  className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors"
                  aria-label="Previous hero slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {heroSlides.map((s, idx) => (
                    <button
                      type="button"
                      key={s.id || idx}
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeSlideIdx ? 'w-6 bg-blue-700' : 'w-2 bg-slate-300 hover:bg-slate-400'
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSlideIdx(prev => (prev + 1) % heroSlides.length)}
                  className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors"
                  aria-label="Next hero slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="h-64 sm:h-80 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
              <SafeImage
                src={activeSlide.bannerImage || '/src/assets/images/hero_tech_banner_1797951725000.jpg'}
                alt={activeSlide.title || 'Syangbo Suppliers Hardware Showcase'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Service & Trust Strip */}
        <div className="border-t border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0" />
              <div>
                <div className="font-semibold text-slate-900">Genuine Brand Warranty</div>
                <div className="text-xs text-slate-500">Official Dell, HP, Epson & Hikvision distributor</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-blue-700 shrink-0" />
              <div>
                <div className="font-semibold text-slate-900">Free Phidim Delivery</div>
                <div className="text-xs text-slate-500">Cash on Delivery across Phidim Municipality</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Wrench className="w-5 h-5 text-blue-700 shrink-0" />
              <div>
                <div className="font-semibold text-slate-900">Scheduled Repair Pickup</div>
                <div className="text-xs text-slate-500">Real-time notifications with exact collection time</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category & Brand */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1.5">Categories</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Shop by Hardware Category</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 mr-1">Brands:</span>
            {brands.map(b => (
              <Link
                key={b}
                to={`/products?brand=${encodeURIComponent(b)}`}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-md transition-colors"
              >
                {b}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group bg-slate-50 border border-slate-200 rounded-xl p-4 card-lift flex flex-col items-center text-center"
            >
              <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-white border border-slate-200/70 mb-3">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  fallbackLabel={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm group-hover:text-blue-700 transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-1">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Collection Grid */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1.5">Featured Stock</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Ready for Dispatch in Phidim</h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map(prod => (
              <div
                key={prod.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden card-lift flex flex-col justify-between"
              >
                <div>
                  <Link to={`/products/${prod.id}`} className="block aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-100">
                    <SafeImage
                      src={prod.images?.[0]}
                      alt={prod.name}
                      fallbackLabel={prod.brand}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-5 space-y-2">
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <span className="font-semibold text-blue-700 uppercase tracking-wide">{prod.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span>{prod.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className={prod.stockQuantity > 0 ? 'text-emerald-700 font-medium' : 'text-rose-600 font-medium'}>
                        {prod.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    <Link
                      to={`/products/${prod.id}`}
                      className="block font-semibold text-slate-900 text-base hover:text-blue-700 transition-colors line-clamp-2 leading-snug"
                    >
                      {prod.name}
                    </Link>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{prod.description}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    {prod.regularPrice > prod.discountPrice && (
                      <div className="text-xs text-slate-400 line-through tabular-nums">
                        NPR {prod.regularPrice?.toLocaleString()}
                      </div>
                    )}
                    <div className="text-lg font-bold text-slate-950 tabular-nums">
                      NPR {(prod.discountPrice || prod.regularPrice)?.toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddToCart(prod)}
                    disabled={prod.stockQuantity <= 0}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Institutional Proof & Reviews */}
      <ClientOrganizationsCarousel />
      <ReviewsCarousel />
    </div>
  );
}
