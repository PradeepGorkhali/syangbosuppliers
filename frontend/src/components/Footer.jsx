import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function Footer() {
  const [contactItems, setContactItems] = useState([]);

  useEffect(() => {
    api
      .get('/contact-content?active=true')
      .then(res => setContactItems(res.data || []))
      .catch(() => {});
  }, []);

  const byType = (type, fallback) => {
    const found = contactItems.find(i => i.type === type);
    return found?.value || fallback;
  };
  return (
    <footer className="bg-slate-50 border-t border-slate-200 text-slate-600 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <div className="text-lg font-extrabold text-slate-900 tracking-tight">
            Syangbo <span className="text-blue-700">Suppliers</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Authorized IT hardware supplier, institutional distributor, and certified repair & maintenance workshop in Phidim, Panchthar, Koshi Province.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Products</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/products?category=Laptops" className="hover:text-blue-700 transition-colors">Laptops</Link></li>
            <li><Link to="/products?category=Desktop+Computers" className="hover:text-blue-700 transition-colors">Desktop Computers</Link></li>
            <li><Link to="/products?category=Printers+%26+Scanners" className="hover:text-blue-700 transition-colors">Printers & Scanners</Link></li>
            <li><Link to="/products?category=CCTV+%26+Security" className="hover:text-blue-700 transition-colors">CCTV & Security</Link></li>
            <li><Link to="/products?category=Networking+%26+Wi-Fi" className="hover:text-blue-700 transition-colors">Networking & UPS</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Services & Support</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/services" className="hover:text-blue-700 transition-colors">Technical Services</Link></li>
            <li><Link to="/mechanical-service" className="hover:text-blue-700 transition-colors">Book On-Site / Workshop Repair</Link></li>
            <li><Link to="/maintenance-request" className="hover:text-blue-700 transition-colors">Product Maintenance Booking</Link></li>
            <li><Link to="/track" className="hover:text-blue-700 transition-colors">Track Order & Service</Link></li>
            <li><Link to="/clients" className="hover:text-blue-700 transition-colors">Institutional Clients</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Store & Workshop</h3>
          <p>{byType('address', 'Main Bazaar, Phidim-4, Panchthar, Nepal')}</p>
          <p className="tabular-nums">{byType('phone', '+977-9842012345 / 024-460123')}</p>
          <p>{byType('email', 'info@syangbosuppliers.com.np')}</p>
          <p className="text-xs text-slate-500 pt-1">{byType('hours', 'Sun – Fri · 9:00 AM – 6:00 PM')}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Syangbo Suppliers, Phidim, Nepal. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <Link to="/about" className="hover:text-slate-900">About</Link>
          <Link to="/contact" className="hover:text-slate-900">Contact</Link>
          <Link to="/login" className="hover:text-slate-900">Staff Console</Link>
        </div>
      </div>
    </footer>
  );
}
