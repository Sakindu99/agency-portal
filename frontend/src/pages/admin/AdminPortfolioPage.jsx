import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Edit3, Eye, EyeOff, Plus, Star, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const CATEGORIES = ['Web App', 'E-Commerce', 'SaaS Dashboard', 'Brand Website', 'Other'];

const EMPTY_ITEM = {
  title: '',
  summary: '',
  category: 'Web App',
  clientType: 'Client Project',
  techStackText: 'React, Node.js, MongoDB, Tailwind CSS',
  liveUrl: '',
  featured: false,
  isPublished: true,
};

export default function AdminPortfolioPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [saving, setSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/portfolio');
      setItems(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load portfolio items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_ITEM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      summary: item.summary || '',
      category: item.category || 'Web App',
      clientType: item.clientType || 'Client Project',
      techStackText: (item.techStack || []).join(', '),
      liveUrl: item.liveUrl || '',
      featured: Boolean(item.featured),
      isPublished: item.isPublished !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        summary: form.summary,
        category: form.category,
        clientType: form.clientType,
        techStack: form.techStackText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        liveUrl: form.liveUrl,
        featured: form.featured,
        isPublished: form.isPublished,
      };
      if (editingId) {
        await api.put(`/admin/portfolio/${editingId}`, payload);
      } else {
        await api.post('/admin/portfolio', payload);
      }
      setModalOpen(false);
      loadPortfolio();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save portfolio item.');
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (item, field) => {
    try {
      await api.put(`/admin/portfolio/${item._id}`, { [field]: !item[field] });
      loadPortfolio();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/portfolio/${deletingItem._id}`);
      setItems((prev) => prev.filter((i) => i._id !== deletingItem._id));
      setDeletingItem(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Public Portfolio Manager ({items.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control which completed studio builds appear on your public Home and Portfolio pages.
          </p>
        </div>

        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Portfolio Build
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n} className="card-surface h-44 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-brand-500" />
          <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            No portfolio builds yet
          </h3>
          <button type="button" onClick={openCreate} className="btn-primary mt-5">
            <Plus className="h-4 w-4" />
            Add First Build
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((item) => (
            <div key={item._id} className="card-surface flex flex-col p-6">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                    {item.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      item.isPublished
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {item.isPublished ? 'Published' : 'Hidden Draft'}
                  </span>
                  {item.featured && (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      Featured
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(item)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-1.5 flex-1 text-sm text-slate-600 dark:text-slate-400">
                {item.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(item.techStack || []).map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-surface-darkElevated dark:text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200/80 pt-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => toggleFlag(item, 'isPublished')}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  {item.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {item.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFlag(item, 'featured')}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  <Star className="h-3.5 w-3.5" />
                  {item.featured ? 'Remove Featured' : 'Mark Featured'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-surface-darkCard">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Portfolio Build' : 'Add Public Portfolio Build'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="max-h-[80vh] space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Client Type Label
                  </label>
                  <input
                    type="text"
                    value={form.clientType}
                    onChange={(e) => setForm({ ...form, clientType: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Summary *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="input-field resize-y"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tech Stack (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.techStackText}
                  onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Live Demo URL (optional)
                </label>
                <input
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                  placeholder="https://..."
                  className="input-field"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="accent-brand-600"
                  />
                  Published on /portfolio
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-brand-600"
                  />
                  Featured on Home page
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Build'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingItem)}
        title="Delete Portfolio Build"
        message={
          deletingItem
            ? `Remove "${deletingItem.title}" from your public portfolio showcase?`
            : ''
        }
        confirmLabel="Delete Build"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
