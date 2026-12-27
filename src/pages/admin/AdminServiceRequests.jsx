import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { Trash2, Calendar, Clock, Send, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    api.get('/service-requests').then(res => setRequests(res.data || [])).catch(console.error);
    api.get('/users?role=technician').then(res => setTechnicians(res.data || [])).catch(console.error);
  };

  const updateRequest = async (id, payload, feedbackMsg = '') => {
    setErrorMsg('');
    try {
      await api.patch(`/service-requests/${id}`, payload);
      if (feedbackMsg) setToast(feedbackMsg);
      fetchData();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to update service request.'));
    }
  };

  const assignTechnician = async (id, techUsername) => {
    const tech = technicians.find(t => t.username === techUsername || t.uid === techUsername);
    if (!tech) return;
    await updateRequest(
      id,
      {
        technicianId: tech.uid,
        technicianUsername: tech.username,
        technicianAssigned: tech.name,
        status: 'Technician Assigned'
      },
      `Assigned ${tech.name} (@${tech.username}) — notification sent to technician.`
    );
  };

  const sendScheduleToCustomer = async (reqObj) => {
    if (!reqObj.pickupDate) {
      setToast('Please choose a pickup/visit date before sending to customer.');
      return;
    }
    await updateRequest(
      reqObj.id,
      {
        pickupDate: reqObj.pickupDate,
        pickupTime: reqObj.pickupTime,
        adminRemarks: reqObj.adminRemarks,
        sendScheduleToCustomer: true
      },
      `Sent scheduled date (${reqObj.pickupDate}) to customer ${reqObj.customerName}.`
    );
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg('');
    try {
      await api.delete(`/service-requests/${deleteTarget.id}`);
      setRequests(prev => prev.filter(r => r.id !== deleteTarget.id));
      setToast(`Deleted service request ${deleteTarget.id}.`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to delete service request.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Technical & Mechanical Services</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Assign services to specific technicians (sends alert + chime to technician dashboard) and send scheduled visit/pickup dates to customers.
        </p>
      </div>

      {toast && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </span>
          <button onClick={() => setToast('')} className="text-xs font-semibold hover:underline">
            Dismiss
          </button>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-700 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2"><AlertCircle className="w-4 h-4" />{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="text-xs font-semibold hover:underline">Dismiss</button>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="p-4">ID & Customer</th>
              <th className="p-4">Service & Tech Notes</th>
              <th className="p-4">Assign Technician & Status</th>
              <th className="p-4">Schedule Pickup / Visit to Customer</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {requests.map(r => (
              <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4">
                  <div className="font-mono font-semibold text-slate-900">{r.id}</div>
                  <div className="text-xs font-medium text-slate-700 mt-0.5">{r.customerName} · {r.phone}</div>
                  {r.organizationName && <div className="text-xs text-blue-700">{r.organizationName}</div>}
                </td>
                <td className="p-4 max-w-xs space-y-1">
                  <div className="font-semibold text-slate-900 text-xs">{r.serviceCategory}</div>
                  <div className="text-xs text-slate-600 line-clamp-2">{r.serviceDescription}</div>
                  {r.technicianNotes && (
                    <div className="text-xs text-blue-700 font-medium">Tech note: {r.technicianNotes}</div>
                  )}
                </td>
                <td className="p-4 space-y-2">
                  <select
                    value={r.technicianUsername || ''}
                    onChange={(e) => assignTechnician(r.id, e.target.value)}
                    className="w-full h-9 bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-700 font-semibold"
                  >
                    <option value="">-- Assign Technician --</option>
                    {technicians.map(t => (
                      <option key={t.uid || t.username} value={t.username}>
                        {t.name} (@{t.username})
                      </option>
                    ))}
                  </select>
                  <select
                    value={r.status}
                    onChange={(e) => updateRequest(r.id, { status: e.target.value })}
                    className="w-full h-9 bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-700 font-semibold"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Technician Assigned">Technician Assigned</option>
                    <option value="Work in Progress">Work in Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Scheduled">Scheduled for Customer</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </td>
                <td className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    <input
                      type="date"
                      value={r.pickupDate || ''}
                      onChange={(e) => updateRequest(r.id, { pickupDate: e.target.value })}
                      className="h-8 bg-white border border-slate-300 rounded-lg px-2 text-xs text-slate-900 tabular-nums"
                    />
                    <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0 ml-1" />
                    <input
                      type="time"
                      value={r.pickupTime || ''}
                      onChange={(e) => updateRequest(r.id, { pickupTime: e.target.value })}
                      className="h-8 bg-white border border-slate-300 rounded-lg px-2 text-xs text-slate-900 tabular-nums"
                    />
                  </div>
                  <button
                    onClick={() => sendScheduleToCustomer(r)}
                    className="h-8 px-3 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{r.scheduleSentToCustomer ? 'Resend Schedule' : 'Send to Customer'}</span>
                  </button>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(r)}
                    className="p-2 bg-rose-50 hover:bg-rose-600 rounded-lg text-rose-600 hover:text-white transition-colors"
                    aria-label="Delete Request"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service Request"
        message={deleteTarget ? `Delete service request ${deleteTarget.id} (${deleteTarget.customerName})?` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
