import React, { useState } from 'react';
import { api } from '../../services/api';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MechanicalServiceRequest() {
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    organizationName: '',
    serviceCategory: 'Computer Repair & Hardware',
    serviceDescription: '',
    location: '',
    preferredDate: '',
    preferredTime: '10:00 AM',
    serviceType: 'On-site service'
  });
  const [submittedId, setSubmittedId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/service-requests', formData);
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
          <h2 className="text-2xl font-bold text-slate-950">Service Request Submitted</h2>
          <p className="text-slate-600 text-sm">
            Your tracking ID is <strong className="font-mono text-slate-950">{submittedId}</strong>. You will be notified once a technician schedules your visit or pickup time.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link to="/track" className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm py-3 rounded-lg">
              Track Request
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
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">Technical Support</p>
            <h1 className="text-2xl font-bold text-slate-950">Book Mechanical & IT Service</h1>
            <p className="text-xs text-slate-500 mt-1">Syangbo Suppliers Workshop & On-Site Engineering · Phidim</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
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
                  placeholder="9842012345"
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
                  placeholder="name@gmail.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Organization (Optional)</label>
                <input
                  type="text"
                  placeholder="School, Office, or Business"
                  value={formData.organizationName}
                  onChange={e => setFormData({ ...formData, organizationName: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service Category</label>
                <select
                  value={formData.serviceCategory}
                  onChange={e => setFormData({ ...formData, serviceCategory: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                >
                  <option value="Computer Repair & Hardware">Computer Repair & Hardware</option>
                  <option value="CCTV Installation & Repair">CCTV Installation & Repair</option>
                  <option value="Networking & LAN Setup">Networking & LAN Setup</option>
                  <option value="Printer Repair & Maintenance">Printer Repair & Maintenance</option>
                  <option value="Biometric Attendance Device">Biometric Attendance Device</option>
                  <option value="UPS & Power Backup Repair">UPS & Power Backup Repair</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service Mode</label>
                <select
                  value={formData.serviceType}
                  onChange={e => setFormData({ ...formData, serviceType: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                >
                  <option value="On-site service">On-site Visit</option>
                  <option value="Workshop service">Workshop Drop-off (Phidim)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Address / Location</label>
                <input
                  type="text"
                  required
                  placeholder="Main Bazaar, Phidim-2"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={formData.preferredDate}
                  onChange={e => setFormData({ ...formData, preferredDate: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Issue Description</label>
              <textarea
                required
                rows={4}
                placeholder="Describe the hardware issue or installation requirement..."
                value={formData.serviceDescription}
                onChange={e => setFormData({ ...formData, serviceDescription: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-lg p-3.5 text-sm focus:outline-none focus:border-blue-700"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-lg transition-colors"
            >
              {loading ? 'Submitting...' : 'Submit Service Request'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
