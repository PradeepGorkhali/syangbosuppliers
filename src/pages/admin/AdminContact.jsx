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
  MapPin,
  Phone,
  Mail,
  Clock,
  Info,
  FileText,
  Inbox,
  Eye,
  EyeOff
} from 'lucide-react';

const TYPE_OPTIONS = [
  { value: 'header', label: 'Page Header', Icon: FileText },
  { value: 'address', label: 'Address', Icon: MapPin },
  { value: 'phone', label: 'Phone', Icon: Phone },
  { value: 'email', label: 'Email', Icon: Mail },
  { value: 'hours', label: 'Opening Hours', Icon: Clock },
  { value: 'info', label: 'General Info', Icon: Info }
];

const MESSAGE_STATUSES = ['New', 'In Review', 'Replied'];

function getTypeMeta(type) {
  return TYPE_OPTIONS.find(t => t.value === type) || TYPE_OPTIONS[5];
}

export default function AdminContact() {
  const [activeTab, setActiveTab] = useState('content');
  const [items, setItems] = useState([]);
  const [messages, setMessages] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { kind: 'content'|'message', item }
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    type: 'info',
    label: '',
    value: '',
    subtext: '',
    order: 1,
    active: true
  });

  const loadContent = () => {
    api
      .get('/contact-content')
      .then(res => setItems(res.data || []))
      .catch(err => setErrorMsg(err.response?.data?.error || 'Failed to load contact page content.'));
  };

  const loadMessages = () => {
    api
      .get('/contact-messages')
      .then(res => setMessages(res.data || []))
      .catch(err => setErrorMsg(err.response?.data?.error || 'Failed to load contact form submissions.'));
  };

  useEffect(() => {
    loadContent();
    loadMessages();
  }, []);

  const unreadCount = messages.filter(m => !m.read).length;

  const openCreate = () => {
    setEditingId(null);
    setErrorMsg('');
    setFormData({
      type: 'info',
      label: '',
      value: '',
      subtext: '',
      order: items.length + 1,
      active: true
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setErrorMsg('');
    setFormData({
      type: item.type || 'info',
      label: item.label || '',
      value: item.value || '',
      subtext: item.subtext || '',
      order: item.order ?? 1,
      active: item.active !== false
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setFeedback('');
    try {
      const payload = { ...formData, order: Number(formData.order) || 1 };
      if (editingId) {
        await api.put(`/contact-content/${editingId}`, payload);
        setFeedback(`Updated contact item "${payload.label}".`);
      } else {
        await api.post('/contact-content', payload);
        setFeedback(`Added contact item "${payload.label}".`);
      }
      setModalOpen(false);
      setEditingId(null);
      loadContent();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to save contact item.')
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleItemActive = async (item) => {
    setErrorMsg('');
    setFeedback('');
    try {
      await api.put(`/contact-content/${item.id}`, { active: item.active === false });
      setFeedback(`"${item.label}" is now ${item.active === false ? 'visible' : 'hidden'}.`);
      loadContent();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to update status.')
      );
    }
  };

  const updateMessage = async (msg, patch) => {
    setErrorMsg('');
    try {
      const res = await api.patch(`/contact-messages/${msg.id}`, patch);
      setMessages(prev => prev.map(m => (m.id === msg.id ? res.data : m)));
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to update message.')
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg('');
    setFeedback('');
    try {
      if (deleteTarget.kind === 'content') {
        await api.delete(`/contact-content/${deleteTarget.item.id}`);
        setItems(prev => prev.filter(i => i.id !== deleteTarget.item.id));
        setFeedback(`Deleted "${deleteTarget.item.label}".`);
      } else {
        await api.delete(`/contact-messages/${deleteTarget.item.id}`);
        setMessages(prev => prev.filter(m => m.id !== deleteTarget.item.id));
        setFeedback(`Deleted message from "${deleteTarget.item.name}".`);
      }
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Delete failed.')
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
          <h1 className="text-2xl font-bold text-slate-950">Contact Page & Form Inbox</h1>
          <p className="text-sm text-slate-600 mt-1">
            Edit contact details shown to visitors and review messages submitted through the contact form.
          </p>
        </div>
        {activeTab === 'content' && (
          <button
            onClick={openCreate}
            className="h-10 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Content Item</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('content')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors inline-flex items-center gap-2 ${
            activeTab === 'content'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Contact Page Content</span>
          <span className="text-xs text-slate-400 tabular-nums">({items.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('messages')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors inline-flex items-center gap-2 ${
            activeTab === 'messages'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>Form Submissions</span>
          <span className="text-xs tabular-nums font-bold text-slate-500">
            ({messages.length}{unreadCount > 0 ? `, ${unreadCount} new` : ''})
          </span>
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

      {activeTab === 'content' ? (
        items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm text-slate-600 mb-3">No contact page content items yet.</p>
            <button
              onClick={openCreate}
              className="h-9 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add First Item</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map(item => {
              const meta = getTypeMeta(item.type);
              const IconComp = meta.Icon;
              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                        <IconComp className="w-4 h-4 shrink-0" />
                        <span>{meta.label}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-400 tabular-nums">#{item.order ?? 1}</span>
                        <span className={item.active !== false ? 'text-emerald-700 font-semibold' : 'text-slate-400 font-semibold'}>
                          {item.active !== false ? 'Visible' : 'Hidden'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500">{item.label}</div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5 break-words">{item.value}</div>
                      {item.subtext && <p className="text-xs text-slate-600 mt-1">{item.subtext}</p>}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => toggleItemActive(item)}
                      className="text-xs font-medium text-slate-600 hover:text-blue-700 inline-flex items-center gap-1"
                    >
                      {item.active !== false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{item.active !== false ? 'Hide' : 'Show'}</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(item)}
                        className="h-8 px-2.5 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ kind: 'content', item })}
                        className="h-8 px-2.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : messages.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-600">No contact form submissions yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`bg-white border rounded-xl p-5 space-y-3 ${
                !msg.read ? 'border-blue-300' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-950 text-sm">{msg.subject || 'General Inquiry'}</h3>
                    {!msg.read && (
                      <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wide">Unread</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-slate-800">{msg.name}</span>
                    {msg.phone && <span className="tabular-nums">· {msg.phone}</span>}
                    {msg.email && <span>· {msg.email}</span>}
                    <span className="text-slate-400 tabular-nums">
                      · {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={msg.status || 'New'}
                    onChange={e => updateMessage(msg, { status: e.target.value, read: true })}
                    className="h-8 bg-slate-50 border border-slate-300 rounded-lg px-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-700"
                  >
                    {MESSAGE_STATUSES.map(st => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => updateMessage(msg, { read: !msg.read })}
                    className="h-8 px-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
                  >
                    {msg.read ? 'Mark Unread' : 'Mark Read'}
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ kind: 'message', item: msg })}
                    className="h-8 px-2.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {msg.message}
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
                {editingId ? 'Edit Contact Content' : 'Add Contact Content'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Content Type</label>
                  <select
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  >
                    {TYPE_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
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
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Label</label>
                <input
                  type="text"
                  required
                  value={formData.label}
                  onChange={e => setFormData({ ...formData, label: e.target.value })}
                  placeholder="e.g. Store Address, Sales Hotline, Page Title"
                  className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Value / Heading</label>
                <input
                  type="text"
                  required
                  value={formData.value}
                  onChange={e => setFormData({ ...formData, value: e.target.value })}
                  placeholder="Main Bazaar, Phidim-4, Panchthar"
                  className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subtext / Helper Note (optional)</label>
                <textarea
                  rows={2}
                  value={formData.subtext}
                  onChange={e => setFormData({ ...formData, subtext: e.target.value })}
                  placeholder="Extra details shown underneath..."
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={e => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 rounded accent-blue-700"
                />
                <span>Visible on Contact page</span>
              </label>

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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'content' ? 'Delete Contact Item' : 'Delete Contact Message'}
        message={
          deleteTarget?.kind === 'content'
            ? `Are you sure you want to delete "${deleteTarget?.item?.label}" from the Contact page?`
            : `Are you sure you want to delete the message from "${deleteTarget?.item?.name}"?`
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
