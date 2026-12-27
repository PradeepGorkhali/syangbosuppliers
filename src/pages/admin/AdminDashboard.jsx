import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import {
  ShoppingBag,
  Wrench,
  Laptop,
  DollarSign,
  Users,
  Calendar,
  ArrowRight,
  Bell,
  X,
  Briefcase,
  Image as ImageIcon,
  MessageSquareQuote,
  Mail
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [users, setUsers] = useState([]);
  const { latestAlert, dismissAlert } = useNotifications();

  const loadOverview = useCallback(() => {
    api.get('/stats').then(res => setStats(res.data)).catch(console.error);
    api.get('/orders').then(res => setOrders(res.data)).catch(console.error);
    api.get('/service-requests').then(res => setServices(res.data)).catch(console.error);
    api.get('/maintenance-requests').then(res => setMaintenance(res.data)).catch(console.error);
    api.get('/users').then(res => setUsers(res.data || [])).catch(console.error);
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (latestAlert) {
      loadOverview();
    }
  }, [latestAlert, loadOverview]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Operations Overview</h1>
        <p className="text-sm text-slate-600 mt-1">
          Live store metrics, technician progress alerts, registered users, and repair pickup schedules.
        </p>
      </div>

      {/* Live Technician / Order Notification Banner */}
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Revenue</span>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-950 tabular-nums">
            NPR {(stats.totalRevenue || 0).toLocaleString()}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Product Orders</span>
            <ShoppingBag className="w-5 h-5 text-blue-700" />
          </div>
          <div className="text-2xl font-bold text-slate-950 tabular-nums">{stats.totalOrders || 0}</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Active Services</span>
            <Wrench className="w-5 h-5 text-blue-700" />
          </div>
          <div className="text-2xl font-bold text-slate-950 tabular-nums">{stats.totalServiceRequests || 0}</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Registered Users</span>
            <Users className="w-5 h-5 text-blue-700" />
          </div>
          <div className="text-2xl font-bold text-slate-950 tabular-nums">{users.length}</div>
        </div>
      </div>

      {/* Site Content & Contact Inbox Quick Access */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/catalog-services"
          className="bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-500">Services Catalog</div>
            <div className="text-lg font-bold text-slate-950 tabular-nums mt-0.5">
              {stats.totalCatalogServices ?? 0}
            </div>
          </div>
          <Briefcase className="w-5 h-5 text-blue-700 shrink-0" />
        </Link>

        <Link
          to="/admin/hero"
          className="bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-500">Hero Slides</div>
            <div className="text-lg font-bold text-slate-950 tabular-nums mt-0.5">
              {stats.totalHeroSlides ?? 0}
            </div>
          </div>
          <ImageIcon className="w-5 h-5 text-blue-700 shrink-0" />
        </Link>

        <Link
          to="/admin/reviews"
          className="bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-500">Reviews Carousel</div>
            <div className="text-lg font-bold text-slate-950 tabular-nums mt-0.5">
              {stats.totalReviews ?? 0}
            </div>
          </div>
          <MessageSquareQuote className="w-5 h-5 text-blue-700 shrink-0" />
        </Link>

        <Link
          to="/admin/contact"
          className="bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-500">Contact Inbox</div>
            <div className="text-lg font-bold text-slate-950 tabular-nums mt-0.5">
              {stats.totalContactMessages ?? 0}
              {(stats.unreadContactMessages || 0) > 0 && (
                <span className="text-xs font-semibold text-blue-700 ml-1.5">
                  ({stats.unreadContactMessages} new)
                </span>
              )}
            </div>
          </div>
          <Mail className="w-5 h-5 text-blue-700 shrink-0" />
        </Link>
      </div>

      {/* Users Directory Summary on Admin Dashboard */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">Users & Technicians Directory</h2>
            <p className="text-xs text-slate-500">Registered customers, staff, and technicians</p>
          </div>
          <Link to="/admin/users" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
            <span>Create / Edit / Delete Users</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Username</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.slice(0, 6).map(u => (
                <tr key={u.uid || u.email}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{u.name}</td>
                  <td className="py-3 pr-4 font-mono text-slate-600">{u.username || '—'}</td>
                  <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-3 pr-4 font-semibold text-blue-700">{u.role}</td>
                  <td className="py-3 text-slate-600 tabular-nums">{u.phone || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders & Technician Repairs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Recent Product Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 5).map(o => (
              <div key={o.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex justify-between items-center gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 font-mono">{o.id}</div>
                  <div className="font-semibold text-slate-900 text-sm truncate">{o.customerName}</div>
                  <div className="text-xs text-slate-500 truncate">{o.phone} · {o.address}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold text-blue-700">{o.orderStatus}</div>
                  <div className="text-sm font-bold text-slate-950 tabular-nums mt-0.5">
                    NPR {(o.totalAmount || 0).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Services & Repair Pickups</h2>
            <Link to="/admin/services" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {maintenance.slice(0, 3).map(m => (
              <div key={m.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex justify-between items-center gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 font-mono">{m.id} · {m.technicianAssigned || 'Unassigned'}</div>
                  <div className="font-semibold text-slate-900 text-sm truncate">{m.productName}</div>
                  <div className="text-xs text-slate-500 truncate">{m.customerName} · {m.status}</div>
                </div>
                <div className="text-right shrink-0">
                  {m.pickupDate ? (
                    <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{m.pickupDate} {m.pickupTime || ''}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">Unscheduled</span>
                  )}
                </div>
              </div>
            ))}
            {services.slice(0, 2).map(s => (
              <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex justify-between items-center gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 font-mono">{s.id} · {s.technicianAssigned || 'Unassigned'}</div>
                  <div className="font-semibold text-slate-900 text-sm truncate">{s.serviceCategory}</div>
                  <div className="text-xs text-slate-500 truncate">{s.customerName} · {s.status}</div>
                </div>
                <div className="text-xs font-semibold text-blue-700 shrink-0 tabular-nums">{s.pickupDate || s.preferredDate}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
