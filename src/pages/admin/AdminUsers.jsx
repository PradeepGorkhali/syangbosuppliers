import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { UserPlus, ShieldCheck, Edit, Trash2, X, Search, CheckCircle2, Wrench } from 'lucide-react';

const ROLES = [
  { value: 'admin', label: 'Admin (Full Access)' },
  { value: 'technician', label: 'Technician (Repairs & Services)' },
  { value: 'sales_person', label: 'Sales Person' },
  { value: 'customer_support', label: 'Customer Support' },
  { value: 'order_management', label: 'Order Management' },
  { value: 'customer', label: 'Customer' }
];

const EMPTY_FORM = {
  name: '',
  email: '',
  username: '',
  password: '',
  phone: '',
  address: '',
  specialty: '',
  role: 'technician'
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    api.get('/users').then(res => setUsers(res.data || [])).catch(console.error);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name || '',
      email: u.email || '',
      username: u.username || '',
      password: '',
      phone: u.phone || '',
      address: u.address || '',
      specialty: u.specialty || '',
      role: u.role || 'customer'
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      if (editingUser) {
        const targetId = editingUser.uid || editingUser.email;
        await api.put(`/users/${encodeURIComponent(targetId)}`, formData);
        setFeedback(`Updated user "${formData.name}".`);
      } else {
        await api.post('/users', formData);
        setFeedback(`Created user "${formData.name}" (${formData.role}).`);
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save user.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback('');
    try {
      const targetId = deleteTarget.uid || deleteTarget.email;
      await api.delete(`/users/${encodeURIComponent(targetId)}`);
      setUsers(prev => prev.filter(item => (item.uid || item.email) !== targetId));
      setFeedback(`Deleted user "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      setFeedback(err.response?.data?.error || (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to delete user.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.username?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Users, Technicians & Roles</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Create, edit, or delete users, assign staff roles, and set login username & password for technicians.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2 text-sm shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Create User / Technician</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, username, email, or phone..."
            className="w-full h-10 bg-white border border-slate-300 rounded-lg pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
          />
        </div>
        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          className="h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm font-medium text-slate-900 focus:outline-none focus:border-blue-700"
        >
          <option value="all">All Roles ({users.length})</option>
          {ROLES.map(r => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Name & Contact</th>
              <th className="p-4">Username</th>
              <th className="p-4">Role</th>
              <th className="p-4">Specialty / Address</th>
              <th className="p-4">Password</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {filteredUsers.map(u => {
              const isPrimaryAdmin = u.email?.toLowerCase() === 'adhikaripradeep11@gmail.com';
              const roleLabel = ROLES.find(r => r.value === u.role)?.label || u.role;
              return (
                <tr key={u.uid || u.email} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <span>{u.name || 'User'}</span>
                      {isPrimaryAdmin && <ShieldCheck className="w-4 h-4 text-blue-700" />}
                      {u.role === 'technician' && <Wrench className="w-3.5 h-3.5 text-blue-700" />}
                    </div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                    {u.phone && <div className="text-xs text-slate-500 tabular-nums">{u.phone}</div>}
                  </td>
                  <td className="p-4 font-mono text-xs text-slate-700">{u.username || '—'}</td>
                  <td className="p-4">
                    <span className={`text-xs font-semibold ${u.role === 'technician' || u.role === 'admin' ? 'text-blue-700' : 'text-slate-700'}`}>
                      {roleLabel}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-slate-600">
                    <div>{u.specialty || '—'}</div>
                    <div className="text-slate-400">{u.address || ''}</div>
                  </td>
                  <td className="p-4 text-xs">
                    {u.hasPassword ? (
                      <span className="text-emerald-700 font-semibold">Set</span>
                    ) : (
                      <span className="text-slate-400">OAuth / Unset</span>
                    )}
                  </td>
                  <td className="p-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => openEditModal(u)}
                      className="p-2 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-lg transition-colors"
                      aria-label="Edit User"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {!isPrimaryAdmin && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(u)}
                        className="p-2 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-lg transition-colors"
                        aria-label="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 my-8">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
              <h2 className="text-lg font-bold text-slate-950">
                {editingUser ? `Edit User · ${editingUser.name}` : 'Create New User / Technician'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Account Role *</label>
                  <select
                    disabled={editingUser?.email?.toLowerCase() === 'adhikaripradeep11@gmail.com'}
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 disabled:bg-slate-100 rounded-lg px-3 text-sm font-medium focus:outline-none focus:border-blue-700"
                  >
                    {ROLES.map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Username {formData.role === 'technician' ? '*' : ''}
                  </label>
                  <input
                    type="text"
                    required={formData.role === 'technician'}
                    placeholder="e.g. ram.tech"
                    value={formData.username}
                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm font-mono focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {editingUser ? 'New Password (leave blank to keep)' : 'Login Password'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser && formData.role === 'technician'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    disabled={editingUser?.email?.toLowerCase() === 'adhikaripradeep11@gmail.com'}
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 disabled:bg-slate-100 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {formData.role === 'technician' ? 'Technical Specialty' : 'Department / Notes'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. CCTV & Laptop Repair"
                    value={formData.specialty}
                    onChange={e => setFormData({ ...formData, specialty: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                  <input
                    type="text"
                    placeholder="Phidim-4, Panchthar"
                    value={formData.address}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-6 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  {editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete User"
        message={deleteTarget ? `Delete "${deleteTarget.name}" (${deleteTarget.email || deleteTarget.username})?` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
