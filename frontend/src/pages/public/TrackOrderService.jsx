import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Search, Package, Wrench, Laptop, Calendar, Clock, CheckCircle2 } from 'lucide-react';

export default function TrackOrderService() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  // Also show recent demo items initially so users can inspect tracking immediately
  const [allData, setAllData] = useState({ orders: [], serviceRequests: [], maintenanceRequests: [] });

  useEffect(() => {
    Promise.all([
      api.get('/orders'),
      api.get('/service-requests'),
      api.get('/maintenance-requests')
    ])
      .then(([o, s, m]) => {
        setAllData({
          orders: o.data || [],
          serviceRequests: s.data || [],
          maintenanceRequests: m.data || []
        });
      })
      .catch(console.error);
  }, []);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(`/track/${encodeURIComponent(query.trim())}`);
      setResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const displayData = results || allData;

  return (
    <div className="bg-white text-slate-900 min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">Live Tracking</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 mb-2">Track Product Orders & Repair Services</h1>
          <p className="text-sm text-slate-600">
            Enter your Order ID (e.g. ORD-1001), Maintenance ID (MNT-8001), Service ID (SRV-5001), or phone number to check status and scheduled pickup times.
          </p>
        </div>

        <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="relative flex-grow">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Enter Order ID, Repair ID, or Phone Number..."
              className="w-full h-11 pl-10 pr-4 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-700"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-11 px-6 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            {loading ? 'Searching...' : 'Track Now'}
          </button>
          {results && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults(null);
              }}
              className="h-11 px-4 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-100"
            >
              Show All
            </button>
          )}
        </form>

        {/* Maintenance & Repaired Product Pickups */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Laptop className="w-5 h-5 text-blue-700" />
            <span>Product Maintenance & Repair Pickups</span>
          </h2>
          {displayData.maintenanceRequests.length === 0 ? (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-500">
              No maintenance records found matching your search.
            </div>
          ) : (
            <div className="space-y-3">
              {displayData.maintenanceRequests.map(m => (
                <div key={m.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-slate-900">{m.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-blue-700">{m.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.customerName}</span>
                    </div>
                    <h3 className="font-semibold text-slate-900 text-base">
                      {m.productName} ({m.brand})
                    </h3>
                    <p className="text-xs text-slate-600">{m.adminRemarks || m.problemDescription}</p>
                  </div>

                  {m.pickupDate ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-left md:text-right shrink-0">
                      <div className="text-xs font-bold text-emerald-800 flex items-center md:justify-end gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Collection Date & Time</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 mt-1 flex items-center md:justify-end gap-3 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                          {m.pickupDate}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-700" />
                          {m.pickupTime || 'Shop Hours'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">Pickup date pending technician update</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Mechanical & Technical Services */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-700" />
            <span>Technical & Mechanical Services</span>
          </h2>
          {displayData.serviceRequests.length === 0 ? (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-500">
              No service requests found matching your search.
            </div>
          ) : (
            <div className="space-y-3">
              {displayData.serviceRequests.map(s => (
                <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-slate-900">{s.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-blue-700">{s.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{s.location}</span>
                    </div>
                    <h3 className="font-semibold text-slate-900 text-base">{s.serviceCategory}</h3>
                    <p className="text-xs text-slate-600">{s.adminRemarks || s.serviceDescription}</p>
                  </div>

                  {s.pickupDate && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-left md:text-right shrink-0">
                      <div className="text-xs font-bold text-blue-800">Scheduled Visit / Pickup</div>
                      <div className="text-sm font-semibold text-slate-900 mt-1 tabular-nums">
                        {s.pickupDate} {s.pickupTime ? `at ${s.pickupTime}` : ''}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Product Orders */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-blue-700" />
            <span>Product Orders</span>
          </h2>
          {displayData.orders.length === 0 ? (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-500">
              No product orders found matching your search.
            </div>
          ) : (
            <div className="space-y-3">
              {displayData.orders.map(o => (
                <div key={o.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-slate-900">{o.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-blue-700">{o.orderStatus}</span>
                      <span aria-hidden="true">·</span>
                      <span>{o.paymentMethod}</span>
                    </div>
                    <h3 className="font-semibold text-slate-900 text-base">{o.customerName}</h3>
                    <p className="text-xs text-slate-600">
                      {o.address}, {o.municipality}
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <div className="text-base font-bold text-slate-950 tabular-nums">
                      NPR {o.totalAmount?.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
