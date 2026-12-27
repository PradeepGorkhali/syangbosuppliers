import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import ConfirmModal from '../../components/ConfirmModal';
import { Plus, Trash2, Edit, X, Star, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    customerName: '',
    organization: '',
    rating: 5,
    comment: '',
    active: true
  });

  const loadReviews = () => {
    api
      .get('/reviews')
      .then(res => setReviews(res.data || []))
      .catch(err => setErrorMsg(err.response?.data?.error || 'Failed to load reviews.'));
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setErrorMsg('');
    setFormData({
      customerName: '',
      organization: '',
      rating: 5,
      comment: '',
      active: true
    });
    setModalOpen(true);
  };

  const openEdit = (rev) => {
    setEditingId(rev.id);
    setErrorMsg('');
    setFormData({
      customerName: rev.customerName || '',
      organization: rev.organization || '',
      rating: rev.rating || 5,
      comment: rev.comment || '',
      active: rev.active !== false
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setFeedback('');
    try {
      const payload = { ...formData, rating: Number(formData.rating) || 5 };
      if (editingId) {
        await api.put(`/reviews/${editingId}`, payload);
        setFeedback(`Updated review by "${payload.customerName}".`);
      } else {
        await api.post('/reviews', payload);
        setFeedback(`Added review by "${payload.customerName}".`);
      }
      setModalOpen(false);
      setEditingId(null);
      loadReviews();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to save review.')
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (rev) => {
    setErrorMsg('');
    setFeedback('');
    try {
      await api.put(`/reviews/${rev.id}`, { active: rev.active === false });
      setFeedback(`Review by "${rev.customerName}" is now ${rev.active === false ? 'visible' : 'hidden'}.`);
      loadReviews();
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
      await api.delete(`/reviews/${deleteTarget.id}`);
      setReviews(prev => prev.filter(r => r.id !== deleteTarget.id));
      setFeedback(`Deleted review by "${deleteTarget.customerName}".`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to delete review.')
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
          <h1 className="text-2xl font-bold text-slate-950">Reviews & Testimonials</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage customer reviews displayed inside the homepage testimonial carousel.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="h-10 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Review</span>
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

      {reviews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600 mb-3">No testimonials added yet.</p>
          <button
            onClick={openCreate}
            className="h-9 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Review</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map(rev => (
            <div
              key={rev.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1 text-amber-500" aria-label={`${rev.rating || 5} out of 5 stars`}>
                    {[...Array(rev.rating || 5)].map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-500" />
                    ))}
                  </div>
                  <span className={rev.active !== false ? 'text-xs font-semibold text-emerald-700' : 'text-xs font-semibold text-slate-400'}>
                    {rev.active !== false ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">"{rev.comment}"</p>
                <div className="text-xs">
                  <span className="font-semibold text-slate-900">{rev.customerName}</span>
                  {rev.organization && (
                    <>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="text-slate-600">{rev.organization}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => toggleActive(rev)}
                  className="text-xs font-medium text-slate-600 hover:text-blue-700 inline-flex items-center gap-1"
                >
                  {rev.active !== false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{rev.active !== false ? 'Hide' : 'Show'}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEdit(rev)}
                    className="h-8 px-2.5 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => setDeleteTarget(rev)}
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
                {editingId ? 'Edit Review' : 'Add Review'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="e.g. Hari Prasad Limbu"
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Organization / Role</label>
                  <input
                    type="text"
                    value={formData.organization}
                    onChange={e => setFormData({ ...formData, organization: e.target.value })}
                    placeholder="e.g. Phidim Municipality"
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Star Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map(val => (
                      <button
                        type="button"
                        key={val}
                        onClick={() => setFormData({ ...formData, rating: val })}
                        className="p-1.5 rounded hover:bg-slate-100"
                        aria-label={`Rate ${val} stars`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            val <= formData.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-5">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={e => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4 rounded accent-blue-700"
                  />
                  <span>Show in homepage carousel</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Testimonial Comment</label>
                <textarea
                  required
                  rows={4}
                  value={formData.comment}
                  onChange={e => setFormData({ ...formData, comment: e.target.value })}
                  placeholder="Share customer feedback..."
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-700"
                />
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
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Review"
        message={`Are you sure you want to delete the review by "${deleteTarget?.customerName}"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
