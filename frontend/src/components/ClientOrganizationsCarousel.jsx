import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Building2 } from 'lucide-react';

export default function ClientOrganizationsCarousel() {
  const [orgs, setOrgs] = useState([]);

  useEffect(() => {
    api.get('/client-orgs').then(res => setOrgs(res.data)).catch(console.error);
  }, []);

  if (orgs.length === 0) return null;

  return (
    <section className="py-16 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">Institutional Partners</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            Trusted by Public Offices, Schools & Hospitals in Panchthar
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {orgs.map(org => (
            <div key={org.id} className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-sm leading-snug">{org.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{org.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
