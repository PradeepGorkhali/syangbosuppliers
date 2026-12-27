import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = () => {
    api.get('/orders').then(res => setOrders(res.data || [])).catch(console.error);
  };

  const updateStatus = async (id, payload) => {
    setErrorMsg('');
    try {
      await api.patch(`/orders/${id}/status`, payload);
      setFeedback(`Updated order ${id}.`);
      fetchOrders();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to update order.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg('');
    setFeedback('');
    try {
      await api.delete(`/orders/${deleteTarget.id}`);
      setOrders(prev => prev.filter(o => o.id !== deleteTarget.id));
      setFeedback(`Deleted order ${deleteTarget.id}.`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to delete order.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Order Management</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Review customer product orders and update dispatch & payment statuses.
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-800 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{feedback}</span>
          <button onClick={() => setFeedback('')} className="hover:underline">Dismiss</button>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-700 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2"><AlertCircle className="w-4 h-4" />{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="hover:underline">Dismiss</button>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Order ID & Customer</th>
              <th className="p-4">Items</th>
              <th className="p-4">Total Amount</th>
              <th className="p-4">Order Status</th>
              <th className="p-4">Payment</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-sm text-slate-500">No orders found.</td>
              </tr>
            ) : (
              orders.map(o => (
                <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="font-mono font-semibold text-slate-900">{o.id}</div>
                    <div className="text-xs text-slate-700 font-medium mt-0.5">{o.customerName} · {o.phone}</div>
                    <div className="text-xs text-slate-500">{o.address}, {o.municipality}</div>
                  </td>
                  <td className="p-4">
                    {o.items?.map((item, i) => (
                      <div key={i} className="text-xs text-slate-700">
                        <span className="font-semibold tabular-nums">{item.quantity}×</span> {item.name}
                      </div>
                    ))}
                  </td>
                  <td className="p-4 font-bold text-slate-950 tabular-nums whitespace-nowrap">
                    NPR {(o.totalAmount || 0).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => updateStatus(o.id, { orderStatus: e.target.value })}
                      className="h-9 bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-700 font-semibold"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <select
                      value={o.paymentStatus || 'Pending'}
                      onChange={(e) => updateStatus(o.id, { paymentStatus: e.target.value })}
                      className="h-9 bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-700 font-medium"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Verified">Verified</option>
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(o)}
                      className="p-2 bg-rose-50 hover:bg-rose-600 rounded-lg text-rose-600 hover:text-white transition-colors"
                      aria-label="Delete Order"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Order"
        message={deleteTarget ? `Delete order ${deleteTarget.id} for ${deleteTarget.customerName}?` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
