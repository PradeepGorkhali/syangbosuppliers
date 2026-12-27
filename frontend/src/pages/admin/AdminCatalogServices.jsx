import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import {
  Plus,
  Trash2,
  Edit,
  X,
  CheckCircle2,
  AlertCircle,
  Wrench,
  ShieldCheck,
  Laptop,
  Cpu,
  Network,
  Printer,
  Eye,
  EyeOff
} from 'lucide-react';

const ICON_OPTIONS = [
  { value: 'laptop', label: 'Laptop / Computer', Icon: Laptop },
  { value: 'shield', label: 'CCTV / Security', Icon: ShieldCheck },
  { value: 'network', label: 'Networking / LAN', Icon: Network },
  { value: 'printer', label: 'Printer / Scanner', Icon: Printer },
  { value: 'cpu', label: 'Biometric / Hardware', Icon: Cpu },
  { value: 'wrench', label: 'Repair / UPS / Tools', Icon: Wrench }
];

function renderServiceIcon(name, className = 'w-5 h-5 text-blue-700') {
  const found = ICON_OPTIONS.find(o => o.value === name) || ICON_OPTIONS[5];
  const IconComp = found.Icon;
  return <IconComp className={className} />;
}

export default function AdminCatalogServices() {
  const [services, setServices] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: 'wrench',
    order: 1,
    active: true
  });

  const loadServices = () => {
    api
      .get('/catalog-services')
      .then(res => setServices(res.data || []))
      .catch(err => setErrorMsg(err.response?.data?.error || 'Failed to load services catalog.'));
  };

  useEffect(() => {
    loadServices();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setErrorMsg('');
    setFormData({
      title: '',
      description: '',
      icon: 'wrench',
      order: services.length + 1,
      active: true
    });
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setEditingId(svc.id);
    setErrorMsg('');
    setFormData({
      title: svc.title || '',
      description: svc.description || '',
      icon: svc.icon || 'wrench',
      order: svc.order ?? 1,
      active: svc.active !== false
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setFeedback('');
    try {
      const payload = {
        ...formData,
        order: Number(formData.order) || 1
      };
      if (editingId) {
        await api.put(`/catalog-services/${editingId}`, payload);
        setFeedback(`Updated service "${payload.title}".`);
      } else {
        await api.post('/catalog-services', payload);
        setFeedback(`Created service "${payload.title}".`);
      }
      setModalOpen(false);
      setEditingId(null);
      loadServices();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to save service.')
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (svc) => {
    setErrorMsg('');
    setFeedback('');
    try {
      await api.put(`/catalog-services/${svc.id}`, { active: svc.active === false });
      setFeedback(`Service "${svc.title}" is now ${svc.active === false ? 'visible' : 'hidden'}.`);
      loadServices();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to update status.')
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg('');
    setFeedback('');
    try {
      await api.delete(`/catalog-services/${deleteTarget.id}`);
      setServices(prev => prev.filter(s => s.id !== deleteTarget.id));
      setFeedback(`Deleted service "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to delete service.')
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Services Catalog</h1>
          <p className="text-sm text-slate-600 mt-1">
            Create, edit, reorder, and delete the services displayed on the public Services page.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="h-10 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
          <button onClick={() => setFeedback('')} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-lg text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} className="text-rose-700 hover:text-rose-950">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {services.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600 mb-3">No services added yet.</p>
          <button
            onClick={openCreate}
            className="h-9 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Service</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(svc => (
            <div
              key={svc.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                    {renderServiceIcon(svc.icon)}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 tabular-nums">Order #{svc.order ?? 1}</span>
                    <span className={svc.active !== false ? 'text-emerald-700 font-semibold' : 'text-slate-400 font-semibold'}>
                      {svc.active !== false ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{svc.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">{svc.description}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => toggleActive(svc)}
                  className="text-xs font-medium text-slate-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  {svc.active !== false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{svc.active !== false ? 'Hide' : 'Show'}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEdit(svc)}
                    className="h-8 px-2.5 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => setDeleteTarget(svc)}
                    className="h-8 px-2.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-lg w-full shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-950">
                {editingId ? 'Edit Service' : 'Add Service'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Computer & Laptop Repair"
                  className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Explain what this service covers..."
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Icon</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ICON_OPTIONS.map(({ value, label, Icon }) => {
                    const selected = formData.icon === value;
                    return (
                      <button
                        type="button"
                        key={value}
                        onClick={() => setFormData({ ...formData, icon: value })}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors ${
                          selected
                            ? 'border-blue-700 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Display Order</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.order}
                    onChange={e => setFormData({ ...formData, order: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm tabular-nums focus:outline-none focus:border-blue-700"
                  />
                </div>
                <label className="flex items-center gap-2 h-10 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={e => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4 rounded accent-blue-700"
                  />
                  <span>Visible on public page</span>
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 px-4 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-300 text-white text-xs font-semibold rounded-lg"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service"
        message={`Are you sure you want to delete "${deleteTarget?.title}" from the Services page?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
