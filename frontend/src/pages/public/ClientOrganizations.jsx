import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Building2 } from 'lucide-react';

export default function ClientOrganizations() {
  const [orgs, setOrgs] = useState([]);

  useEffect(() => {
    api.get('/client-orgs').then(res => setOrgs(res.data)).catch(console.error);
  }, []);

  return (
    <div className="bg-white text-slate-900 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">Institutional Partners</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mb-3">
            Government, Education & Healthcare Clients
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Organizations across Panchthar District and Koshi Province supplied and maintained by Syangbo Suppliers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {orgs.map(org => (
            <div key={org.id} className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 text-blue-700 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-base">{org.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{org.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
