import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import SafeImage from '../../components/SafeImage';
import ConfirmModal from '../../components/ConfirmModal';
import { Plus, Trash2, Edit, X, Upload, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react';

const DEFAULT_IMAGE = '/src/assets/images/product_laptop_dell_1797951725273.jpg';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    category: 'Laptops',
    brand: 'Dell',
    model: '',
    sku: '',
    description: '',
    specifications: '',
    regularPrice: '',
    discountPrice: '',
    stockQuantity: 10,
    warranty: '1 Year Authorized Brand Warranty',
    condition: 'Brand New',
    featured: false,
    images: [DEFAULT_IMAGE]
  });

  useEffect(() => {
    fetchProducts();
    api.get('/categories').then(res => setCategories(res.data)).catch(console.error);
  }, []);

  const fetchProducts = () => {
    api.get('/products').then(res => setProducts(res.data)).catch(console.error);
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadStatus('');
    const data = new FormData();
    for (let i = 0; i < files.length; i++) {
      data.append('images', files[i]);
    }
    try {
      const res = await api.post('/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const urls = res.data.urls || [];
      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []).filter(Boolean), ...urls]
      }));
      setUploadStatus(`Uploaded ${urls.length} image(s) (${res.data.provider || 'cloudinary'}).`);
    } catch (err) {
      console.error('Image upload failed', err);
      setUploadStatus('Upload failed. Check Cloudinary configuration or image size.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (idx) => {
    setFormData(prev => {
      const next = prev.images.filter((_, i) => i !== idx);
      return { ...prev, images: next.length > 0 ? next : [DEFAULT_IMAGE] };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedback('');
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, formData);
        setFeedback(`Updated "${formData.name}".`);
      } else {
        await api.post('/products', formData);
        setFeedback(`Created "${formData.name}".`);
      }
      setModalOpen(false);
      setEditingId(null);
      fetchProducts();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to save product.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg('');
    setFeedback('');
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setProducts(prev => prev.filter(item => item.id !== deleteTarget.id));
      setFeedback(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || (err.response?.status === 401 ? 'Session expired. Please sign in again.' : 'Failed to delete product.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setUploadStatus('');
    setFormData({
      ...p,
      images: p.images && p.images.length > 0 ? p.images : [DEFAULT_IMAGE]
    });
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    setUploadStatus('');
    setFormData({
      name: '',
      category: categories[0]?.name || 'Laptops',
      brand: 'Dell',
      model: '',
      sku: '',
      description: '',
      specifications: '',
      regularPrice: '',
      discountPrice: '',
      stockQuantity: 10,
      warranty: '1 Year Authorized Brand Warranty',
      condition: 'Brand New',
      featured: false,
      images: [DEFAULT_IMAGE]
    });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Product Catalog</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Add hardware inventory and upload multiple product photos via Cloudinary.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2 text-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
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

      {/* Products Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Brand</th>
              <th className="p-4">Price (NPR)</th>
              <th className="p-4">Stock</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {products.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                    <SafeImage src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate max-w-xs">{p.name}</div>
                    <div className="text-xs text-slate-500 tabular-nums">{p.images?.length || 1} Image(s)</div>
                  </div>
                </td>
                <td className="p-4 text-slate-700">{p.category}</td>
                <td className="p-4 text-slate-700">{p.brand}</td>
                <td className="p-4 font-bold text-slate-950 tabular-nums">
                  NPR {(p.discountPrice || p.regularPrice || 0).toLocaleString()}
                </td>
                <td className="p-4">
                  <span className={`text-xs font-semibold tabular-nums ${p.stockQuantity > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {p.stockQuantity > 0 ? `${p.stockQuantity} in stock` : 'Out of stock'}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => openEdit(p)}
                    className="p-2 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-lg transition-colors"
                    aria-label="Edit Product"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    className="p-2 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-lg transition-colors"
                    aria-label="Delete Product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-200 pb-4">
              <h3 className="text-lg font-bold text-slate-950">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={e => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Model</label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={e => setFormData({ ...formData, model: e.target.value })}
                    className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Regular Price (NPR)</label>
                  <input
                    type="number"
                    required
                    value={formData.regularPrice}
                    onChange={e => setFormData({ ...formData, regularPrice: Number(e.target.value) })}
                    className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Offer Price (NPR)</label>
                  <input
                    type="number"
                    required
                    value={formData.discountPrice}
                    onChange={e => setFormData({ ...formData, discountPrice: Number(e.target.value) })}
                    className="w-full h-11 bg-white border border-slate-300 rounded-lg px-3.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 tabular-nums"
                  />
                </div>
              </div>

              {/* Multi-Image Cloudinary Upload */}
              <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <label className="block text-xs font-semibold text-slate-700">
                  Product Gallery Images (Multiple Upload via Cloudinary)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="cursor-pointer bg-white hover:bg-slate-100 border border-slate-300 px-4 py-2 rounded-lg text-xs font-semibold text-slate-800 inline-flex items-center gap-2 transition-colors">
                    <Upload className="w-4 h-4 text-blue-700" />
                    <span>{uploading ? 'Uploading...' : 'Select Images'}</span>
                    <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1 tabular-nums">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {formData.images?.length || 0} attached
                  </span>
                </div>
                {uploadStatus && <p className="text-xs text-blue-700 font-medium">{uploadStatus}</p>}
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 pt-2">
                  {formData.images?.map((img, idx) => (
                    <div key={idx} className="relative h-16 rounded-lg overflow-hidden border border-slate-200 bg-white group">
                      <SafeImage src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm text-slate-900 focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Technical Specifications</label>
                <textarea
                  rows={3}
                  value={formData.specifications}
                  onChange={e => setFormData({ ...formData, specifications: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm text-slate-900 focus:outline-none focus:border-blue-700 font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label htmlFor="featured" className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={formData.featured}
                    onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-700"
                  />
                  <span>Feature on Storefront Home</span>
                </label>

                <button
                  type="submit"
                  className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm"
                >
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.name}" from the catalog?` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
