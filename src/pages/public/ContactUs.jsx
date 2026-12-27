import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { MapPin, Phone, Mail, Clock, Info, CheckCircle2, AlertCircle } from 'lucide-react';

const ICON_MAP = {
  address: MapPin,
  phone: Phone,
  email: Mail,
  hours: Clock,
  info: Info
};

const DEFAULT_ITEMS = [
  {
    id: 'fallback-addr',
    type: 'address',
    label: 'Address',
    value: 'Main Bazaar, Phidim-4, Panchthar District, Koshi Province, Nepal'
  },
  {
    id: 'fallback-phone',
    type: 'phone',
    label: 'Phone',
    value: '+977-9842012345 / 024-460123'
  },
  {
    id: 'fallback-email',
    type: 'email',
    label: 'Email',
    value: 'info@syangbosuppliers.com.np'
  },
  {
    id: 'fallback-hours',
    type: 'hours',
    label: 'Hours',
    value: 'Sunday – Friday · 9:00 AM – 6:00 PM'
  }
];

export default function ContactUs() {
  const [contentItems, setContentItems] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api
      .get('/contact-content?active=true')
      .then(res => setContentItems(res.data || []))
      .catch(console.error);
  }, []);

  const headerItem = contentItems.find(i => i.type === 'header');
  const detailItems = contentItems.filter(i => i.type !== 'header');
  const displayedDetails = detailItems.length > 0 ? detailItems : DEFAULT_ITEMS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await api.post('/contact', formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not send your inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white text-slate-900 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
            {headerItem?.label || 'Contact'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mb-2">
            {headerItem?.value || 'Visit or Message Syangbo Suppliers'}
          </h1>
          <p className="text-sm text-slate-600">
            {headerItem?.subtext || 'Questions about institutional quotes, stock availability, or workshop repairs.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="text-lg font-bold text-slate-900">Phidim Store & Workshop</h2>
            <div className="space-y-4 text-sm text-slate-700">
              {displayedDetails.map(item => {
                const IconComp = ICON_MAP[item.type] || Info;
                return (
                  <div key={item.id} className="flex items-start gap-3">
                    <IconComp className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-500">{item.label}</div>
                      <div className={`text-slate-900 font-medium break-words ${item.type === 'phone' ? 'tabular-nums' : ''}`}>
                        {item.value}
                      </div>
                      {item.subtext && <div className="text-xs text-slate-500 mt-0.5">{item.subtext}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-xl font-bold text-slate-900">Inquiry Sent</h3>
                <p className="text-sm text-slate-600">Our team in Phidim will respond shortly.</p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 px-5 py-2.5 bg-blue-700 text-white text-xs font-semibold rounded-lg"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-lg text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg p-3.5 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-lg transition-colors"
                >
                  {loading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
