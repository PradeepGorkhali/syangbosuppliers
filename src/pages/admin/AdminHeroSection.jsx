import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import SafeImage from '../../components/SafeImage';
import ConfirmModal from '../../components/ConfirmModal';
import { Plus, Trash2, Edit, X, Upload, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';

const DEFAULT_BANNER = '/src/assets/images/hero_tech_banner_1797951725000.jpg';

export default function AdminHeroSection() {
  const [slides, setSlides] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    eyebrow: 'Syangbo Suppliers · Phidim, Panchthar',
    title: '',
    subtitle: '',
    bannerImage: DEFAULT_BANNER,
    primaryCtaLabel: 'Browse All Hardware',
    primaryCtaLink: '/products',
    secondaryCtaLabel: 'Book Repair Service',
    secondaryCtaLink: '/mechanical-service',
    order: 1,
    active: true
  });

  const loadSlides = () => {
    api
      .get('/hero-slides')
      .then(res => setSlides(res.data || []))
      .catch(err => setErrorMsg(err.response?.data?.error || 'Failed to load hero section slides.'));
  };

  useEffect(() => {
    loadSlides();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setErrorMsg('');
    setUploadStatus('');
    setFormData({
      eyebrow: 'Syangbo Suppliers · Phidim, Panchthar',
      title: '',
      subtitle: '',
      bannerImage: DEFAULT_BANNER,
      primaryCtaLabel: 'Browse All Hardware',
      primaryCtaLink: '/products',
      secondaryCtaLabel: 'Book Repair Service',
      secondaryCtaLink: '/mechanical-service',
      order: slides.length + 1,
      active: true
    });
    setModalOpen(true);
  };

  const openEdit = (slide) => {
    setEditingId(slide.id);
    setErrorMsg('');
    setUploadStatus('');
    setFormData({
      eyebrow: slide.eyebrow || '',
      title: slide.title || '',
      subtitle: slide.subtitle || '',
      bannerImage: slide.bannerImage || DEFAULT_BANNER,
      primaryCtaLabel: slide.primaryCtaLabel || 'Browse All Hardware',
      primaryCtaLink: slide.primaryCtaLink || '/products',
      secondaryCtaLabel: slide.secondaryCtaLabel || 'Book Repair Service',
      secondaryCtaLink: slide.secondaryCtaLink || '/mechanical-service',
      order: slide.order ?? 1,
      active: slide.active !== false
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadStatus('');
    const data = new FormData();
    data.append('images', files[0]);
    try {
      const res = await api.post('/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const url = res.data.urls?.[0];
      if (url) {
        setFormData(prev => ({ ...prev, bannerImage: url }));
        setUploadStatus(`Banner uploaded (${res.data.provider || 'cloudinary'}).`);
      }
    } catch (err) {
      setUploadStatus('Upload failed. Check image size or paste a direct image URL.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setFeedback('');
    try {
      const payload = { ...formData, order: Number(formData.order) || 1 };
      if (editingId) {
        await api.put(`/hero-slides/${editingId}`, payload);
        setFeedback(`Updated hero slide "${payload.title}".`);
      } else {
        await api.post('/hero-slides', payload);
        setFeedback(`Created hero slide "${payload.title}".`);
      }
      setModalOpen(false);
      setEditingId(null);
      loadSlides();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to save hero slide.')
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (slide) => {
    setErrorMsg('');
    setFeedback('');
    try {
      await api.put(`/hero-slides/${slide.id}`, { active: slide.active === false });
      setFeedback(`Hero slide "${slide.title}" is now ${slide.active === false ? 'visible' : 'hidden'}.`);
      loadSlides();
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
      await api.delete(`/hero-slides/${deleteTarget.id}`);
      setSlides(prev => prev.filter(s => s.id !== deleteTarget.id));
      setFeedback(`Deleted hero slide "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to delete hero slide.')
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
          <h1 className="text-2xl font-bold text-slate-950">Hero Section Slides</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage headlines, descriptions, banner images, and buttons shown at the top of the homepage.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="h-10 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Hero Slide</span>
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

      {slides.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600 mb-3">No hero slides configured yet.</p>
          <button
            onClick={openCreate}
            className="h-9 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Slide</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {slides.map(slide => (
            <div
              key={slide.id}
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
            >
              <div className="md:col-span-4 aspect-[16/9] rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                <SafeImage
                  src={slide.bannerImage}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="md:col-span-8 flex flex-col justify-between gap-4 min-w-0">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-blue-700 uppercase tracking-wider truncate">
                      {slide.eyebrow || 'Syangbo Suppliers'}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-400 tabular-nums">Order #{slide.order ?? 1}</span>
                      <span className={slide.active !== false ? 'text-emerald-700 font-semibold' : 'text-slate-400 font-semibold'}>
                        {slide.active !== false ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-slate-950 leading-snug">{slide.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{slide.subtitle}</p>
                  <div className="flex flex-wrap gap-3 pt-1 text-xs text-slate-500">
                    <span>
                      Primary: <strong className="text-slate-800">{slide.primaryCtaLabel}</strong> ({slide.primaryCtaLink})
                    </span>
                    <span>
                      Secondary: <strong className="text-slate-800">{slide.secondaryCtaLabel}</strong> ({slide.secondaryCtaLink})
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => toggleActive(slide)}
                    className="text-xs font-medium text-slate-600 hover:text-blue-700 inline-flex items-center gap-1"
                  >
                    {slide.active !== false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{slide.active !== false ? 'Hide' : 'Show'}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEdit(slide)}
                      className="h-8 px-2.5 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => setDeleteTarget(slide)}
                      className="h-8 px-2.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl w-full shadow-2xl my-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-950">
                {editingId ? 'Edit Hero Slide' : 'Add Hero Slide'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Eyebrow / Subtitle Tag</label>
                  <input
                    type="text"
                    value={formData.eyebrow}
                    onChange={e => setFormData({ ...formData, eyebrow: e.target.value })}
                    placeholder="Syangbo Suppliers · Phidim, Panchthar"
                    className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Slide Order</label>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Headline Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Authorized IT Hardware & Technical Services in Phidim"
                  className="w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
                <textarea
                  rows={2}
                  value={formData.subtitle}
                  onChange={e => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="Short supporting paragraph for the hero banner..."
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Banner Image</label>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-4 aspect-[16/9] rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                    <SafeImage src={formData.bannerImage} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="sm:col-span-8 space-y-2">
                    <input
                      type="text"
                      value={formData.bannerImage}
                      onChange={e => setFormData({ ...formData, bannerImage: e.target.value })}
                      placeholder="Image URL or /src/assets/images/..."
                      className="w-full h-9 bg-white border border-slate-300 rounded-lg px-3 text-xs focus:outline-none focus:border-blue-700"
                    />
                    <label className="inline-flex items-center gap-2 h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? 'Uploading...' : 'Upload Banner Photo'}</span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                    {uploadStatus && <p className="text-[11px] text-slate-600">{uploadStatus}</p>}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Primary Button Label</label>
                  <input
                    type="text"
                    value={formData.primaryCtaLabel}
                    onChange={e => setFormData({ ...formData, primaryCtaLabel: e.target.value })}
                    className="w-full h-9 bg-white border border-slate-300 rounded-lg px-3 text-xs focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Primary Button Link</label>
                  <input
                    type="text"
                    value={formData.primaryCtaLink}
                    onChange={e => setFormData({ ...formData, primaryCtaLink: e.target.value })}
                    placeholder="/products"
                    className="w-full h-9 bg-white border border-slate-300 rounded-lg px-3 text-xs focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Secondary Button Label</label>
                  <input
                    type="text"
                    value={formData.secondaryCtaLabel}
                    onChange={e => setFormData({ ...formData, secondaryCtaLabel: e.target.value })}
                    className="w-full h-9 bg-white border border-slate-300 rounded-lg px-3 text-xs focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Secondary Button Link</label>
                  <input
                    type="text"
                    value={formData.secondaryCtaLink}
                    onChange={e => setFormData({ ...formData, secondaryCtaLink: e.target.value })}
                    placeholder="/mechanical-service"
                    className="w-full h-9 bg-white border border-slate-300 rounded-lg px-3 text-xs focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={e => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 rounded accent-blue-700"
                />
                <span>Visible on homepage</span>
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
                  disabled={saving || uploading}
                  className="h-9 px-4 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-300 text-white text-xs font-semibold rounded-lg"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Hero Slide"
        message={`Are you sure you want to delete the hero slide "${deleteTarget?.title}"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
