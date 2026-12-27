import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ShoppingBag, Wrench, Laptop, Calendar, Clock, CheckCircle2, Bell, X } from 'lucide-react';

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const { latestAlert, dismissAlert } = useNotifications();
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [maintenance, setMaintenance] = useState([]);

  const fetchCustomerData = useCallback(() => {
    api.get('/orders').then(res => setOrders(res.data || [])).catch(console.error);
    api.get('/service-requests').then(res => setServices(res.data || [])).catch(console.error);
    api.get('/maintenance-requests').then(res => setMaintenance(res.data || [])).catch(console.error);
  }, []);

  useEffect(() => {
    fetchCustomerData();
  }, [fetchCustomerData]);

  useEffect(() => {
    if (latestAlert) {
      fetchCustomerData();
    }
  }, [latestAlert, fetchCustomerData]);

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Customer Dashboard</p>
            <h1 className="text-2xl font-bold text-slate-950 mt-1">Welcome, {user?.name}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/products" className="px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-lg">
              Shop Hardware
            </Link>
            <Link to="/maintenance-request" className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg">
              Book Maintenance
            </Link>
            <Link to="/track" className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg">
              Live Tracking
            </Link>
            <button onClick={logout} className="px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg">
              Sign Out
            </button>
          </div>
        </div>

        {/* Live Pickup / Dispatch Notification Banner */}
        {latestAlert && (
          <div className="bg-blue-700 text-white rounded-xl p-4 flex items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 shrink-0" />
              <div>
                <div className="font-bold text-sm">{latestAlert.title}</div>
                <div className="text-xs text-blue-100 mt-0.5">{latestAlert.message}</div>
              </div>
            </div>
            <button onClick={dismissAlert} className="p-1.5 rounded-lg hover:bg-blue-600 text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 font-medium">Product Orders</div>
              <div className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">{orders.length}</div>
            </div>
            <ShoppingBag className="w-6 h-6 text-blue-700" />
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 font-medium">Service Requests</div>
              <div className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">{services.length}</div>
            </div>
            <Wrench className="w-6 h-6 text-blue-700" />
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 font-medium">Maintenance Bookings</div>
              <div className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">{maintenance.length}</div>
            </div>
            <Laptop className="w-6 h-6 text-blue-700" />
          </div>
        </div>

        {/* Repaired Products & Pickup Schedules */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Repaired Products & Pickup Schedules</h2>
          <div className="space-y-3">
            {maintenance.map(m => (
              <div key={m.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900">{m.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-blue-700">{m.status}</span>
                  </div>
                  <div className="font-semibold text-slate-900 text-sm">{m.productName} ({m.brand})</div>
                  <div className="text-xs text-slate-600">{m.adminRemarks || m.problemDescription}</div>
                </div>
                {m.pickupDate ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 text-left sm:text-right shrink-0">
                    <div className="text-xs font-bold text-emerald-800 flex items-center sm:justify-end gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Collection Scheduled</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 mt-1 flex items-center sm:justify-end gap-2 tabular-nums">
                      <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{m.pickupDate}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{m.pickupTime || 'Shop Hours'}</span>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">Pickup time pending</span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Orders & Service Requests */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Product Orders</h2>
            <div className="space-y-3">
              {orders.map(o => (
                <div key={o.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center gap-3">
                  <div>
                    <div className="text-xs text-slate-500 font-mono">{o.id} · {o.orderStatus}</div>
                    <div className="font-semibold text-slate-900 text-sm mt-0.5">{o.address}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-950 tabular-nums">NPR {o.totalAmount?.toLocaleString()}</div>
                    <div className="text-xs text-slate-500 tabular-nums">{new Date(o.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Service Requests</h2>
            <div className="space-y-3">
              {services.map(s => (
                <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center gap-3">
                  <div>
                    <div className="text-xs text-slate-500 font-mono">{s.id} · {s.status}</div>
                    <div className="font-semibold text-slate-900 text-sm mt-0.5">{s.serviceCategory}</div>
                  </div>
                  <div className="text-right text-xs text-slate-600 tabular-nums">
                    {s.pickupDate ? `Scheduled: ${s.pickupDate} ${s.pickupTime || ''}` : s.preferredDate}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
