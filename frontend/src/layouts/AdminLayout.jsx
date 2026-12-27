import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Wrench,
  Laptop,
  Package,
  Users,
  LogOut,
  Home,
  Menu,
  X,
  ShieldCheck,
  Bell,
  Volume2,
  VolumeX,
  Briefcase,
  MessageSquareQuote,
  Image as ImageIcon,
  Mail
} from 'lucide-react';

const ROLE_LABELS = {
  admin: 'Super Admin',
  sales_person: 'Sales Person',
  customer_support: 'Customer Support',
  order_management: 'Order Management',
  technician: 'Technician',
  customer: 'Customer'
};

export default function AdminLayout() {
  const { user, logout, isAdmin } = useAuth();
  const { notifications, unreadCount, markAllAsRead, soundEnabled, setSoundEnabled } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = [
    { name: 'Overview', path: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { name: 'Orders', path: '/admin/orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { name: 'Service Requests', path: '/admin/services', icon: <Wrench className="w-4 h-4" /> },
    { name: 'Repair & Pickup', path: '/admin/maintenance', icon: <Laptop className="w-4 h-4" /> },
    { name: 'Products', path: '/admin/products', icon: <Package className="w-4 h-4" /> },
    { name: 'Services Catalog', path: '/admin/catalog-services', icon: <Briefcase className="w-4 h-4" /> },
    { name: 'Hero Section', path: '/admin/hero', icon: <ImageIcon className="w-4 h-4" /> },
    { name: 'Reviews Carousel', path: '/admin/reviews', icon: <MessageSquareQuote className="w-4 h-4" /> },
    { name: 'Contact & Inbox', path: '/admin/contact', icon: <Mail className="w-4 h-4" /> },
    ...(isAdmin
      ? [{ name: 'Users & Technicians', path: '/admin/users', icon: <Users className="w-4 h-4" /> }]
      : [])
  ];

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-6">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-200">
          <div className="w-9 h-9 rounded-lg bg-blue-700 flex items-center justify-center font-bold text-white text-sm shrink-0">
            SS
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 text-sm truncate">Syangbo Suppliers</h3>
            <p className="text-xs text-blue-700 font-semibold truncate">
              {ROLE_LABELS[user?.role] || 'Staff Console'}
            </p>
          </div>
        </div>

        <nav className="space-y-1 text-sm font-medium">
          {navItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-colors ${
                  active
                    ? 'bg-blue-700 text-white font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-5 border-t border-slate-200 space-y-3">
        <div className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
            <span className="truncate">{user?.name || 'Admin'}</span>
          </div>
          <div className="text-[11px] text-slate-500 truncate mt-0.5">{user?.email}</div>
        </div>

        <Link
          to="/"
          className="flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-blue-700 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>Back to Storefront</span>
        </Link>

        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 py-2 rounded-lg text-xs font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-40 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-700 text-white font-bold text-xs flex items-center justify-center">
            SS
          </div>
          <div>
            <span className="font-bold text-slate-900 text-sm">Admin Console</span>
            <span className="text-xs text-slate-500 ml-2">· {ROLE_LABELS[user?.role] || 'Staff'}</span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          aria-label="Toggle Console Navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-72 max-w-[85vw] bg-white h-full p-5 shadow-xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-slate-200 p-5 flex-col sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-4 sm:p-6 lg:p-8 min-w-0">
        {/* Top Utility Notification Strip */}
        <div className="max-w-6xl mx-auto mb-6 flex justify-end items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 hover:bg-slate-50"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-blue-700" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            <span>{soundEnabled ? 'Alerts Sound On' : 'Alerts Muted'}</span>
          </button>

          <div className="relative">
            <button
              onClick={() => {
                setNotifOpen(!notifOpen);
                if (!notifOpen && unreadCount > 0) markAllAsRead();
              }}
              className="relative h-9 px-3 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 hover:bg-slate-50"
            >
              <Bell className="w-3.5 h-3.5 text-blue-700" />
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl py-3 z-50">
                <div className="px-4 pb-2 border-b border-slate-100 flex justify-between items-center">
                  <span className="font-semibold text-sm text-slate-900">Admin Alerts</span>
                  <button onClick={markAllAsRead} className="text-xs font-medium text-blue-700 hover:underline">
                    Mark read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-5 text-center text-xs text-slate-500">No alerts yet.</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`px-4 py-3 text-xs ${!n.read ? 'bg-blue-50/70' : ''}`}>
                        <div className="font-semibold text-slate-900">{n.title}</div>
                        <div className="text-slate-600 mt-0.5">{n.message}</div>
                        <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
