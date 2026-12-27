import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Wrench, ShieldCheck, Laptop, Cpu, Network, Printer, ArrowRight } from 'lucide-react';

const ICON_MAP = {
  laptop: Laptop,
  shield: ShieldCheck,
  network: Network,
  printer: Printer,
  cpu: Cpu,
  wrench: Wrench
};

export default function Services() {
  const [servicesList, setServicesList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/catalog-services?active=true')
      .then(res => setServicesList(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white text-slate-900 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">Technical Services</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mb-3 text-balance">
            Certified Repair & IT Infrastructure Support in Phidim
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Book on-site technician visits or drop off hardware at our Phidim workshop. Track repair progress and receive exact pickup dates and times via live notifications.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-6 h-48 animate-pulse" />
            ))}
          </div>
        ) : servicesList.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
            No services are currently listed. Please check back soon or submit a repair request below.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesList.map(s => {
              const IconComp = ICON_MAP[s.icon] || Wrench;
              return (
                <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6 card-lift">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                      <IconComp className="w-6 h-6 text-blue-700" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{s.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{s.description}</p>
                  </div>
                  <Link
                    to="/mechanical-service"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    <span>Request Service</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-bold">Need Workshop Maintenance or On-Site Inspection?</h2>
            <p className="text-slate-300 text-sm">
              Submit a service ticket or maintenance booking and receive your scheduled collection date and time directly in your account.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/mechanical-service"
              className="px-5 py-3 bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Book Mechanical Repair
            </Link>
            <Link
              to="/maintenance-request"
              className="px-5 py-3 bg-white hover:bg-slate-100 text-slate-900 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Product Maintenance
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
