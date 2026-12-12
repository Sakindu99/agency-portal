import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRightCircle,
  CalendarClock,
  Edit3,
  Lock,
  Plus,
  Repeat,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import api from '../../services/api';
import { TEAM_MEMBERS } from '../../config/brand';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AmountSliderInput from '../../components/common/AmountSliderInput';
import { PRIORITY_META, formatDate, parseBudgetEstimate } from '../../utils/projectMeta';

const EMPTY_WORK = {
  title: '',
  category: 'available',
  summary: '',
  clientHint: '',
  priority: 'medium',
  statusLabel: 'Open Slot',
  timeline: '',
  estimatedBudgetAmount: '',
  tagsText: '',
  assignedMembers: [],
};

export default function AdminWorksPage() {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Create / Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_WORK);
  const [saving, setSaving] = useState(false);

  // Convert-to-project modal state
  const [convertingItem, setConvertingItem] = useState(null);
  const [convertForm, setConvertForm] = useState({ clientName: '', clientEmail: '', totalAmount: '' });
  const [converting, setConverting] = useState(false);

  // Delete confirm modal state
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadWorks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/works');
      setItems(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load private works board.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorks();
  }, [loadWorks]);

  const openCreate = (defaultCategory = 'available') => {
    setEditingId(null);
    setForm({ ...EMPTY_WORK, category: defaultCategory });
    setEditorOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      category: item.category || 'available',
      summary: item.summary || '',
      clientHint: item.clientHint || '',
      priority: item.priority || 'medium',
      statusLabel: item.statusLabel || 'Open',
      timeline: item.timeline || '',
      estimatedBudgetAmount: parseBudgetEstimate(item.estimatedBudget),
      tagsText: (item.tags || []).join(', '),
      assignedMembers: item.assignedMembers || [],
    });
    setEditorOpen(true);
  };

  const toggleMember = (name) => {
    setForm((prev) => ({
      ...prev,
      assignedMembers: prev.assignedMembers.includes(name)
        ? prev.assignedMembers.filter((m) => m !== name)
        : [...prev.assignedMembers, name],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        category: form.category,
        summary: form.summary,
        clientHint: form.clientHint,
        priority: form.priority,
        statusLabel: form.statusLabel,
        timeline: form.timeline,
        estimatedBudget:
          form.estimatedBudgetAmount !== '' && Number(form.estimatedBudgetAmount) > 0
            ? `$${Number(form.estimatedBudgetAmount).toLocaleString()}`
            : '',
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        assignedMembers: form.assignedMembers,
      };

      if (editingId) {
        await api.put(`/admin/works/${editingId}`, payload);
        setNotice('Private work item updated.');
      } else {
        await api.post('/admin/works', payload);
        setNotice('Added to your private team board.');
      }

      setEditorOpen(false);
      loadWorks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save work item.');
    } finally {
      setSaving(false);
    }
  };

  const handleSwapCategory = async (item) => {
    const nextCategory = item.category === 'available' ? 'upcoming' : 'available';
    try {
      await api.put(`/admin/works/${item._id}`, { category: nextCategory });
      loadWorks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to move item.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/works/${deletingItem._id}`);
      setItems((prev) => prev.filter((i) => i._id !== deletingItem._id));
      setDeletingItem(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item.');
    } finally {
      setDeleting(false);
    }
  };

  const handleConvert = async (e) => {
    e.preventDefault();
    if (!convertingItem) return;
    setConverting(true);
    setError('');
    try {
      await api.post(`/admin/works/${convertingItem._id}/convert`, {
        clientName: convertForm.clientName,
        clientEmail: convertForm.clientEmail,
        totalAmount: convertForm.totalAmount === '' ? 0 : Number(convertForm.totalAmount),
      });
      setConvertingItem(null);
      setConvertForm({ clientName: '', clientEmail: '', totalAmount: '' });
      setNotice(`Converted "${convertingItem.title}" into an active client project!`);
      loadWorks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not convert to client project.');
    } finally {
      setConverting(false);
    }
  };

  const availableCount = items.filter((i) => i.category === 'available').length;
  const upcomingCount = items.filter((i) => i.category === 'upcoming').length;
  const filtered = tab === 'all' ? items : items.filter((i) => i.category === tab);

  return (
    <div className="space-y-6">
      {/* Privacy Banner & Header */}
      <div className="card-surface flex flex-col justify-between gap-4 border-brand-500/30 bg-brand-500/5 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400">
            <Lock className="h-3.5 w-3.5" />
            Strictly Private · Visible Only to the 3 Team Admins
          </div>
          <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
            Available &amp; Upcoming Works Board
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Track open leads, available work slots, and upcoming scheduled builds internally—then
            convert any item into a live client project with one click.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openCreate('available')}
            className="btn-primary whitespace-nowrap text-xs"
          >
            <Plus className="h-4 w-4 shrink-0" />
            Add Work Item
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${items.length})` },
          { id: 'available', label: `Available Works (${availableCount})` },
          { id: 'upcoming', label: `Upcoming Works (${upcomingCount})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              tab === t.id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-surface-darkCard dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          {notice}
        </div>
      )}

      {/* Board Cards */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n} className="card-surface h-48 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <Lock className="mx-auto h-8 w-8 text-brand-500" />
          <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            No items in this board yet
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Add available work opportunities or upcoming scheduled builds for your 3-member team.
          </p>
          <button
            type="button"
            onClick={() => openCreate(tab === 'upcoming' ? 'upcoming' : 'available')}
            className="btn-primary mt-5"
          >
            <Plus className="h-4 w-4" />
            Add First Item
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => {
            const prio = PRIORITY_META[item.priority] || PRIORITY_META.medium;
            const isAvailable = item.category === 'available';

            return (
              <div key={item._id} className="card-surface flex flex-col p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        isAvailable
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-purple-500/15 text-purple-600 dark:text-purple-400'
                      }`}
                    >
                      {isAvailable ? 'Available Work' : 'Upcoming Work'}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${prio.badgeClass}`}>
                      {prio.label} Priority
                    </span>
                    {item.statusLabel && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {item.statusLabel}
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

                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                {item.clientHint && (
                  <p className="mt-0.5 text-xs font-medium text-brand-600 dark:text-brand-400">
                    Lead / Client Note: {item.clientHint}
                  </p>
                )}
                {item.summary && (
                  <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
                    {item.summary}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {item.timeline && (
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {item.timeline}
                    </span>
                  )}
                  {item.estimatedBudget && <span>Est. Budget: {item.estimatedBudget}</span>}
                  <span>Added {formatDate(item.createdAt)}</span>
                </div>

                {(item.tags?.length > 0 || item.assignedMembers?.length > 0) && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(item.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-surface-darkElevated dark:text-slate-300"
                      >
                        <Tag className="h-3 w-3" />
                        {tag}
                      </span>
                    ))}
                    {(item.assignedMembers || []).map((member) => (
                      <span
                        key={member}
                        className="rounded-md bg-brand-500/10 px-2 py-0.5 text-[11px] font-semibold text-brand-600 dark:text-brand-400"
                      >
                        {member}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => handleSwapCategory(item)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Repeat className="h-3.5 w-3.5" />
                    Move to {isAvailable ? 'Upcoming' : 'Available'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConvertingItem(item);
                      setConvertForm({
                        clientName: item.clientHint || '',
                        clientEmail: '',
                        totalAmount: parseBudgetEstimate(item.estimatedBudget),
                      });
                    }}
                    className="btn-primary px-3.5 py-1.5 text-xs"
                  >
                    <ArrowRightCircle className="h-3.5 w-3.5" />
                    Convert to Client Project
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Work Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-surface-darkCard">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Private Work Item' : 'Add Private Work Item'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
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
                  placeholder="e.g. Restaurant Ordering Web App"
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Board Section
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="available">Available Work</option>
                    <option value="upcoming">Upcoming Work</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="input-field"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Status Label
                  </label>
                  <input
                    type="text"
                    value={form.statusLabel}
                    onChange={(e) => setForm({ ...form, statusLabel: e.target.value })}
                    placeholder="Open Slot / In Discussion / Scheduled"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Client / Lead Note
                  </label>
                  <input
                    type="text"
                    value={form.clientHint}
                    onChange={(e) => setForm({ ...form, clientHint: e.target.value })}
                    placeholder="e.g. Referral from Client A"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Timeline
                </label>
                <input
                  type="text"
                  value={form.timeline}
                  onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                  placeholder="e.g. Next 2 weeks"
                  className="input-field"
                />
              </div>

              <AmountSliderInput
                label="Estimated Budget (USD)"
                value={form.estimatedBudgetAmount}
                onChange={(val) => setForm({ ...form, estimatedBudgetAmount: val })}
                currency="USD"
                min={0}
                max={10000}
                step={100}
                placeholder="Type budget or drag $100 slider"
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Summary / Internal Notes
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="Internal notes visible only to the 3 admins..."
                  className="input-field resize-y"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                  placeholder="MERN, E-Commerce, Dashboard"
                  className="input-field"
                />
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tentative Team Members
                </p>
                <div className="flex flex-wrap gap-2">
                  {TEAM_MEMBERS.map((m) => {
                    const active = form.assignedMembers.includes(m.name);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMember(m.name)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          active
                            ? 'border-brand-500 bg-brand-500/15 text-brand-600 dark:text-brand-400'
                            : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'
                        }`}
                      >
                        {m.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setEditorOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add to Board'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Convert to Client Project Modal */}
      {convertingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-surface-darkCard">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Convert to Active Client Project
              </h3>
              <button
                type="button"
                onClick={() => setConvertingItem(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleConvert} className="space-y-4 p-6">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Converting <span className="font-semibold text-slate-900 dark:text-white">{convertingItem.title}</span>{' '}
                will move it into <strong>All Client Projects</strong> and auto-link it when the
                client signs up with this email.
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Client Name *
                </label>
                <input
                  type="text"
                  required
                  value={convertForm.clientName}
                  onChange={(e) => setConvertForm({ ...convertForm, clientName: e.target.value })}
                  placeholder="Client A"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Client Email *
                </label>
                <input
                  type="email"
                  required
                  value={convertForm.clientEmail}
                  onChange={(e) => setConvertForm({ ...convertForm, clientEmail: e.target.value })}
                  placeholder="clienta@example.com"
                  className="input-field"
                />
              </div>
              <AmountSliderInput
                label="Initial Project Total (USD)"
                value={convertForm.totalAmount}
                onChange={(val) => setConvertForm({ ...convertForm, totalAmount: val })}
                currency="USD"
                min={0}
                max={10000}
                step={100}
                placeholder="Type budget or drag $100 slider"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConvertingItem(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={converting} className="btn-primary">
                  {converting ? 'Converting...' : 'Convert to Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingItem)}
        title="Delete Work Item"
        message={
          deletingItem
            ? `Remove "${deletingItem.title}" from your private Available & Upcoming Works board?`
            : ''
        }
        confirmLabel="Delete Item"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
