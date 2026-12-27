import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import ClientOrganizationsCarousel from '../../components/ClientOrganizationsCarousel';
import SafeImage from '../../components/SafeImage';

export default function AboutUs() {
  const [cms, setCms] = useState({});

  useEffect(() => {
    api.get('/cms').then(res => setCms(res.data)).catch(console.error);
  }, []);

  return (
    <div className="bg-white text-slate-900 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">About Us</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 leading-tight text-balance">
              Authorized Technology Partner in Phidim, Panchthar
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {cms.aboutText ||
                'Syangbo Suppliers in Phidim, Panchthar delivers genuine IT hardware, institutional equipment supply, and certified mechanical & electronic repair services across Koshi Province.'}
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="text-sm font-bold text-slate-900">Genuine Hardware</div>
                <div className="text-xs text-slate-600 mt-1">Authorized Dell, HP, Epson & Hikvision warranty support.</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="text-sm font-bold text-slate-900">Certified Workshop</div>
                <div className="text-xs text-slate-600 mt-1">In-house mechanical & motherboard diagnostics with pickup scheduling.</div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
              <SafeImage
                src="/src/assets/images/hero_tech_banner_1797951725000.jpg"
                alt="Syangbo Suppliers Hardware Store"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <ClientOrganizationsCarousel />
      </div>
    </div>
  );
}
