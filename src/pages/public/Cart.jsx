import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { Trash2, ShoppingCart, ArrowRight } from 'lucide-react';
import SafeImage from '../../components/SafeImage';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="bg-white text-slate-900 min-h-[70vh] flex items-center justify-center py-12 px-4">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-10 text-center max-w-md w-full space-y-5">
          <ShoppingCart className="w-12 h-12 text-slate-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Your Shopping Cart is Empty</h2>
          <p className="text-slate-600 text-sm">Browse laptops, desktops, printers, and networking hardware from our store.</p>
          <Link to="/products" className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm px-6 py-3 rounded-lg transition-colors">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white text-slate-900 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
            Shopping Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </h1>
          <button onClick={clearCart} className="text-xs font-medium text-rose-600 hover:underline">
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            {cart.map(item => {
              const price = item.discountPrice || item.regularPrice;
              return (
                <div key={item.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-24 aspect-[4/3] rounded-lg bg-white overflow-hidden shrink-0 border border-slate-200">
                    <SafeImage src={item.images?.[0]} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <div className="text-xs text-slate-500">{item.brand} · {item.category}</div>
                    <h3 className="font-semibold text-slate-900 text-base">{item.name}</h3>
                    <div className="text-slate-900 font-bold text-sm mt-1 tabular-nums">NPR {price?.toLocaleString()}</div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-3 py-1.5 font-semibold hover:bg-slate-100">-</button>
                      <span className="px-3 py-1.5 text-sm font-semibold tabular-nums">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-3 py-1.5 font-semibold hover:bg-slate-100">+</button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" aria-label="Remove item">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-6 h-fit space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums">NPR {cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phidim Delivery</span>
                <span className="text-emerald-700 font-semibold">Free</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-950">
                <span>Total</span>
                <span className="tabular-nums">NPR {cartTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full h-11 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link to="/products" className="block text-center text-xs text-slate-600 hover:text-slate-900">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
