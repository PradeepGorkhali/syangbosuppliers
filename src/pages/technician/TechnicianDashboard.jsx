import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { playNotificationSound } from '../../utils/sound';
import {
  Wrench,
  Laptop,
  Bell,
  Volume2,
  VolumeX,
  CheckCircle2,
  PlayCircle,
  Calendar,
  LogOut,
  Home,
  X
} from 'lucide-react';

export default function TechnicianDashboard() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllAsRead, latestAlert, dismissAlert, soundEnabled, setSoundEnabled } =
    useNotifications();

  const [services, setServices] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [notesMap, setNotesMap] = useState({});
  const [notifOpen, setNotifOpen] = useState(false);

  const fetchAssignedJobs = useCallback(() => {
    if (!user) return;
    const params = new URLSearchParams();
    if (user.username) params.set('technicianUsername', user.username);
    if (user.uid) params.set('technicianId', user.uid);

    api
      .get(`/service-requests?${params.toString()}`)
      .then(res => setServices(res.data || []))
      .catch(console.error);

    api
      .get(`/maintenance-requests?${params.toString()}`)
      .then(res => setMaintenance(res.data || []))
      .catch(console.error);
  }, [user]);

  useEffect(() => {
    fetchAssignedJobs();
  }, [fetchAssignedJobs]);

  // Auto-refresh jobs when an incoming notification targets this technician
  useEffect(() => {
    if (latestAlert) {
      fetchAssignedJobs();
    }
  }, [latestAlert, fetchAssignedJobs]);

  const updateServiceStatus = async (id, status) => {
    const technicianNotes = notesMap[id];
    await api.patch(`/service-requests/${id}`, {
      status,
      ...(technicianNotes !== undefined ? { technicianNotes } : {}),
      updatedByRole: 'technician'
    });
    fetchAssignedJobs();
  };

  const updateMaintenanceStatus = async (id, status) => {
    const technicianNotes = notesMap[id];
    await api.patch(`/maintenance-requests/${id}`, {
      status,
      ...(technicianNotes !== undefined ? { technicianNotes } : {}),
      updatedByRole: 'technician'
    });
    fetchAssignedJobs();
  };

  const totalJobs = services.length + maintenance.length;
  const inProgressCount =
    services.filter(s => s.status === 'Work in Progress' || s.status === 'In Progress').length +
    maintenance.filter(m => m.status === 'Work in Progress' || m.status === 'Maintenance in Progress').length;
  const completedCount =
    services.filter(s => s.status === 'Completed').length +
    maintenance.filter(m => m.status === 'Completed' || m.status === 'Ready for Collection').length;

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-blue-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
              TECH
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-slate-950 text-sm sm:text-base truncate">
                Technician Workspace · {user?.name}
              </h1>
              <p className="text-xs text-slate-500 truncate">
                @{user?.username} · {user?.specialty || 'Technical & Mechanical Service'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playNotificationSound();
              }}
              className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                soundEnabled
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-500'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  if (!notifOpen && unreadCount > 0) markAllAsRead();
                }}
                className="relative w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700"
                aria-label="Technician Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl py-3 z-50">
                  <div className="px-4 pb-2 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-semibold text-sm text-slate-900">Your Job Alerts</span>
                    <button onClick={markAllAsRead} className="text-xs font-medium text-blue-700 hover:underline">
                      Mark read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-500">No job alerts yet.</div>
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

            <Link
              to="/"
              className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Store</span>
            </Link>

            <button
              onClick={logout}
              className="h-9 px-3 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Live Alert Banner when Admin assigns a job */}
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

        {/* Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Jobs</div>
            <div className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">{totalJobs}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Work in Progress</div>
            <div className="text-2xl font-bold text-blue-700 mt-1 tabular-nums">{inProgressCount}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Jobs</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{completedCount}</div>
          </div>
        </div>

        {/* Assigned Field / Mechanical Service Requests */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-700" />
            <span>Assigned Mechanical & Technical Services</span>
          </h2>

          {services.length === 0 ? (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500">
              No field/technical service requests assigned to you right now.
            </div>
          ) : (
            <div className="space-y-4">
              {services.map(s => (
                <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-slate-900">{s.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">{s.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{s.location}</span>
                      </div>
                      <h3 className="font-bold text-slate-950 text-base mt-1">{s.serviceCategory}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Customer: <span className="font-medium text-slate-800">{s.customerName}</span> ({s.phone})
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{s.serviceDescription}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        onClick={() => updateServiceStatus(s.id, 'Work in Progress')}
                        className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          s.status === 'Work in Progress'
                            ? 'bg-blue-700 text-white'
                            : 'bg-white border border-slate-300 text-slate-800 hover:bg-blue-50 hover:border-blue-300'
                        }`}
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Work in Progress</span>
                      </button>
                      <button
                        onClick={() => updateServiceStatus(s.id, 'Completed')}
                        className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          s.status === 'Completed'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white border border-slate-300 text-slate-800 hover:bg-emerald-50 hover:border-emerald-300'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Completed</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200">
                    <input
                      type="text"
                      placeholder="Add technician work summary for Admin..."
                      value={notesMap[s.id] !== undefined ? notesMap[s.id] : s.technicianNotes || ''}
                      onChange={e => setNotesMap(prev => ({ ...prev, [s.id]: e.target.value }))}
                      onBlur={() => {
                        if (notesMap[s.id] !== undefined && notesMap[s.id] !== s.technicianNotes) {
                          updateServiceStatus(s.id, s.status);
                        }
                      }}
                      className="flex-grow h-9 bg-white border border-slate-300 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-blue-700"
                    />
                    {s.scheduleSentToCustomer && s.pickupDate && (
                      <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 shrink-0 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        Customer Scheduled: {s.pickupDate} {s.pickupTime}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Assigned Workshop Maintenance / Product Repairs */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Laptop className="w-5 h-5 text-blue-700" />
            <span>Assigned Hardware Repairs & Maintenance</span>
          </h2>

          {maintenance.length === 0 ? (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500">
              No hardware maintenance jobs assigned to you right now.
            </div>
          ) : (
            <div className="space-y-4">
              {maintenance.map(m => (
                <div key={m.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-slate-900">{m.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">{m.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{m.warrantyStatus}</span>
                      </div>
                      <h3 className="font-bold text-slate-950 text-base mt-1">
                        {m.productName} ({m.brand})
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Customer: <span className="font-medium text-slate-800">{m.customerName}</span> ({m.phone})
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{m.problemDescription}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        onClick={() => updateMaintenanceStatus(m.id, 'Work in Progress')}
                        className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          m.status === 'Work in Progress'
                            ? 'bg-blue-700 text-white'
                            : 'bg-white border border-slate-300 text-slate-800 hover:bg-blue-50 hover:border-blue-300'
                        }`}
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Work in Progress</span>
                      </button>
                      <button
                        onClick={() => updateMaintenanceStatus(m.id, 'Completed')}
                        className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          m.status === 'Completed'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white border border-slate-300 text-slate-800 hover:bg-emerald-50 hover:border-emerald-300'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Completed</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200">
                    <input
                      type="text"
                      placeholder="Add repair completion notes for Admin..."
                      value={notesMap[m.id] !== undefined ? notesMap[m.id] : m.technicianNotes || ''}
                      onChange={e => setNotesMap(prev => ({ ...prev, [m.id]: e.target.value }))}
                      onBlur={() => {
                        if (notesMap[m.id] !== undefined && notesMap[m.id] !== m.technicianNotes) {
                          updateMaintenanceStatus(m.id, m.status);
                        }
                      }}
                      className="flex-grow h-9 bg-white border border-slate-300 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-blue-700"
                    />
                    {m.scheduleSentToCustomer && m.pickupDate && (
                      <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 shrink-0 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        Pickup Sent: {m.pickupDate} {m.pickupTime}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
