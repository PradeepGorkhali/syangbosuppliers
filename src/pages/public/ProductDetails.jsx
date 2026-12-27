import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { ShoppingCart, CheckCircle2, ShieldCheck, ArrowLeft, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import SafeImage from '../../components/SafeImage';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart } = useCart();
  const [toast, setToast] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/products/${id}`).then(res => setProduct(res.data)).catch(console.error);
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-[60vh] bg-white text-slate-900 flex items-center justify-center">
        <div className="text-center space-y-2">
          <h2 className="text-lg font-semibold">Loading Product Details...</h2>
          <Link to="/products" className="text-blue-700 text-sm hover:underline">Back to Products</Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setToast(`Added ${quantity} × "${product.name}" to cart`);
    setTimeout(() => setToast(''), 2500);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/checkout');
  };

  return (
    <div className="bg-white text-slate-900 min-h-screen py-10 pb-24 md:pb-14">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-lg shadow-xl flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Link to="/products" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-sm mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Hardware Catalog</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
              <SafeImage
                src={product.images?.[activeImage] || product.images?.[0]}
                alt={product.name}
                fallbackLabel={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images?.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden bg-slate-50 border transition-all ${
                      activeImage === idx ? 'border-blue-700 ring-2 ring-blue-700/20' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-6 space-y-6 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="space-y-2">
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span className="font-semibold text-blue-700 uppercase">{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                {product.sku && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{product.sku}</span>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 leading-tight">{product.name}</h1>
            </div>

            <div className="border-y border-slate-200 py-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
                  NPR {(product.discountPrice || product.regularPrice)?.toLocaleString()}
                </span>
                {product.regularPrice > product.discountPrice && (
                  <span className="text-sm text-slate-400 line-through tabular-nums">
                    NPR {product.regularPrice?.toLocaleString()}
                  </span>
                )}
              </div>
              <span className={`text-xs font-semibold ${product.stockQuantity > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                {product.stockQuantity > 0 ? `${product.stockQuantity} units available` : 'Out of Stock'}
              </span>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{product.description}</p>

            {product.specifications && (
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">Technical Specifications</h2>
                <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-700 whitespace-pre-line font-mono leading-relaxed">
                  {product.specifications}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
              <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-lg p-3">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
                <span>{product.warranty || '1 Year Brand Warranty'}</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-lg p-3">
                <Truck className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Free Delivery in Phidim</span>
              </div>
            </div>

            {/* Quantity & CTA */}
            <div className="pt-2 space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-700">Quantity</span>
                <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3.5 py-2 hover:bg-slate-100 text-slate-900 font-semibold"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 text-sm font-semibold text-slate-900 tabular-nums">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3.5 py-2 hover:bg-slate-100 text-slate-900 font-semibold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stockQuantity <= 0}
                  className="flex-1 h-12 bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={product.stockQuantity <= 0}
                  className="flex-1 h-12 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-lg transition-colors"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
