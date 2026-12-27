import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { CheckCircle2 } from 'lucide-react';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    customerName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    municipality: 'Phidim Municipality',
    district: 'Panchthar',
    province: 'Koshi Province',
    paymentMethod: 'Cash on Delivery',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(null);
  const navigate = useNavigate();

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const orderPayload = {
        ...formData,
        items: cart.map(item => ({
          productId: item.id,
          name: item.name,
          price: item.discountPrice || item.regularPrice,
          quantity: item.quantity
        })),
        totalAmount: cartTotal,
        paymentStatus: 'Pending',
        orderStatus: 'Confirmed'
      };
      const res = await api.post('/orders', orderPayload);
      setOrderPlaced(res.data);
      clearCart();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="bg-white text-slate-900 min-h-screen py-16 flex items-center justify-center px-4">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center max-w-lg w-full space-y-5">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-950">Order Confirmed</h2>
          <p className="text-slate-600 text-sm">
            Order <strong className="font-mono text-slate-950">{orderPlaced.id}</strong> is confirmed and being prepared for dispatch.
          </p>
          <div className="bg-white border border-slate-200 p-4 rounded-xl text-left text-xs space-y-1.5 text-slate-700">
            <div><span className="font-semibold text-slate-900">Total Amount:</span> NPR {orderPlaced.totalAmount?.toLocaleString()}</div>
            <div><span className="font-semibold text-slate-900">Payment:</span> {orderPlaced.paymentMethod}</div>
            <div><span className="font-semibold text-slate-900">Delivery:</span> {orderPlaced.address}, {orderPlaced.municipality}</div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button onClick={() => navigate('/track')} className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm py-3 rounded-lg">
              Track Order
            </button>
            <button onClick={() => navigate('/')} className="flex-1 bg-white border border-slate-300 text-slate-700 font-semibold text-sm py-3 rounded-lg">
              Back to Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white text-slate-900 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 mb-8">Checkout & Delivery</h1>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">Customer & Delivery Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Municipality</label>
                <input
                  type="text"
                  required
                  value={formData.municipality}
                  onChange={e => setFormData({ ...formData, municipality: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Street Address / Landmark</label>
              <input
                type="text"
                required
                placeholder="e.g. Main Bazaar, Phidim-4"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Payment Method</label>
              <select
                value={formData.paymentMethod}
                onChange={e => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
              >
                <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                <option value="Bank Transfer">Bank Transfer (Global IME / Nabil Bank)</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-6 h-fit space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">Order Review</h2>
            <div className="space-y-3 max-h-60 overflow-y-auto divide-y divide-slate-200">
              {cart.map(item => (
                <div key={item.id} className="pt-2.5 flex justify-between text-sm gap-3">
                  <div>
                    <div className="font-medium text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500">Qty: {item.quantity}</div>
                  </div>
                  <div className="font-semibold text-slate-900 tabular-nums shrink-0">
                    NPR {((item.discountPrice || item.regularPrice) * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="text-emerald-700 font-semibold">Free</span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-950 pt-1">
                <span>Total Payable</span>
                <span className="tabular-nums">NPR {cartTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || cart.length === 0}
              className="w-full h-12 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white font-semibold text-sm rounded-lg transition-colors"
            >
              {loading ? 'Placing Order...' : 'Confirm Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
