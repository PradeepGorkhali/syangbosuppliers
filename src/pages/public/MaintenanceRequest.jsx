import React, { useState } from 'react';
import { api } from '../../services/api';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MaintenanceRequest() {
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    organizationName: '',
    productCategory: 'Laptop / Desktop',
    productName: '',
    brand: '',
    model: '',
    serialNumber: '',
    warrantyStatus: 'Under Warranty',
    problemDescription: '',
    appointmentDate: '',
    appointmentTime: '02:00 PM'
  });
  const [submittedId, setSubmittedId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/maintenance-requests', formData);
      setSubmittedId(res.data.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-white text-slate-900 min-h-screen py-16 flex items-center justify-center px-4">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center max-w-lg w-full space-y-5">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-950">Maintenance Booking Confirmed</h2>
          <p className="text-slate-600 text-sm">
            Maintenance ID: <strong className="font-mono text-slate-950">{submittedId}</strong>. Once repaired, our supplier team will assign your collection date and time and notify you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link to="/track" className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm py-3 rounded-lg">
              Track Pickup Schedule
            </Link>
            <Link to="/" className="flex-1 bg-white border border-slate-300 text-slate-700 font-semibold text-sm py-3 rounded-lg">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white text-slate-900 min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to="/services" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-900 text-sm mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Services</span>
        </Link>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">Workshop Maintenance</p>
            <h1 className="text-2xl font-bold text-slate-950">Electronic Product Maintenance Booking</h1>
            <p className="text-xs text-slate-500 mt-1">Schedule a diagnostic drop-off and receive pickup notifications.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Contact Number</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={formData.productCategory}
                  onChange={e => setFormData({ ...formData, productCategory: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                >
                  <option value="Laptop / Desktop">Laptop / Desktop</option>
                  <option value="Printer / Scanner">Printer / Scanner</option>
                  <option value="CCTV / Security">CCTV / Security</option>
                  <option value="UPS / Power Backup">UPS / Power Backup</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dell Inspiron 3520"
                  value={formData.productName}
                  onChange={e => setFormData({ ...formData, productName: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Brand</label>
                <input
                  type="text"
                  required
                  placeholder="Dell, HP, Epson..."
                  value={formData.brand}
                  onChange={e => setFormData({ ...formData, brand: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Drop-off Appointment Date</label>
                <input
                  type="date"
                  required
                  value={formData.appointmentDate}
                  onChange={e => setFormData({ ...formData, appointmentDate: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Warranty Status</label>
                <select
                  value={formData.warrantyStatus}
                  onChange={e => setFormData({ ...formData, warrantyStatus: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                >
                  <option value="Under Warranty">Under Warranty</option>
                  <option value="Out of Warranty">Out of Warranty</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Problem Description</label>
              <textarea
                required
                rows={4}
                placeholder="Describe symptoms or damage..."
                value={formData.problemDescription}
                onChange={e => setFormData({ ...formData, problemDescription: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg p-3.5 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-lg transition-colors"
            >
              {loading ? 'Booking...' : 'Submit Maintenance Booking'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
