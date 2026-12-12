import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  ExternalLink,
  ListChecks,
  MessageSquarePlus,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import api from '../../services/api';
import { TEAM_MEMBERS } from '../../config/brand';
import AmountSliderInput from '../common/AmountSliderInput';
import { PAYMENT_STATUSES, PROJECT_STAGES, formatDate, formatMoney } from '../../utils/projectMeta';

const MILESTONE_STYLES = {
  done: {
    row: 'border-emerald-500/30 bg-emerald-500/10',
    select:
      'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  in_progress: {
    row: 'border-amber-500/35 bg-amber-500/10',
    select:
      'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  pending: {
    row: 'border-sky-500/30 bg-sky-500/10',
    select:
      'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300',
  },
};

const DEFAULT_MILESTONES = [
  { title: 'Discovery & Requirements', status: 'in_progress' },
  { title: 'UI/UX Design & Wireframes', status: 'pending' },
  { title: 'Full-Stack Development', status: 'pending' },
  { title: 'Testing, QA & Launch', status: 'pending' },
];

const EMPTY_FORM = {
  title: '',
  description: '',
  clientName: '',
  clientEmail: '',
  status: 'discovery',
  progressPercent: 10,
  dueDate: '',
  assignedMembers: [],
  milestones: DEFAULT_MILESTONES,
  payment: {
    totalAmount: '',
    amountPaid: '',
    currency: 'USD',
    status: 'unpaid',
    paymentLink: '',
    note: 'Payment provider link will be shared here once ready.',
  },
};

export default function ProjectEditorModal({ project, teamAdmins = [], onClose, onSaved }) {
  const isEditing = Boolean(project?._id);
  const [activeTab, setActiveTab] = useState('details');
  const [form, setForm] = useState(EMPTY_FORM);
  const [updates, setUpdates] = useState([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newUpdateMsg, setNewUpdateMsg] = useState('');
  const [newUpdateUrl, setNewUpdateUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [postingUpdate, setPostingUpdate] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const memberOptions =
    teamAdmins.length > 0
      ? teamAdmins.map((a) => ({ label: a.fullName, sub: a.title || a.email }))
      : TEAM_MEMBERS.map((m) => ({ label: m.name, sub: m.role }));

  useEffect(() => {
    if (project) {
      setForm({
        title: project.title || '',
        description: project.description || '',
        clientName: project.clientName || '',
        clientEmail: project.clientEmail || '',
        status: project.status || 'discovery',
        progressPercent: Number(project.progressPercent) || 0,
        dueDate: project.dueDate ? new Date(project.dueDate).toISOString().slice(0, 10) : '',
        assignedMembers: Array.isArray(project.assignedMembers) ? project.assignedMembers : [],
        milestones: Array.isArray(project.milestones) ? project.milestones : [],
        payment: {
          totalAmount: project.payment?.totalAmount ? Number(project.payment.totalAmount) : '',
          amountPaid: project.payment?.amountPaid ? Number(project.payment.amountPaid) : '',
          currency: project.payment?.currency || 'USD',
          status: project.payment?.status || 'unpaid',
          paymentLink: project.payment?.paymentLink || '',
          note:
            project.payment?.note !== undefined
              ? project.payment.note
              : 'Payment provider link will be shared here once ready.',
        },
      });
      setUpdates(Array.isArray(project.updates) ? project.updates : []);
    } else {
      setForm(EMPTY_FORM);
      setUpdates([]);
    }
  }, [project]);

  const toggleMember = (name) => {
    setForm((prev) => {
      const exists = prev.assignedMembers.includes(name);
      return {
        ...prev,
        assignedMembers: exists
          ? prev.assignedMembers.filter((m) => m !== name)
          : [...prev.assignedMembers, name],
      };
    });
  };

  const addMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    setForm((prev) => ({
      ...prev,
      milestones: [...prev.milestones, { title: newMilestoneTitle.trim(), status: 'pending' }],
    }));
    setNewMilestoneTitle('');
  };

  const updateMilestoneStatus = (idx, nextStatus) => {
    setForm((prev) => {
      const next = prev.milestones.map((m, i) =>
        i === idx
          ? {
              ...m,
              status: nextStatus,
              completedAt: nextStatus === 'done' ? m.completedAt || new Date().toISOString() : null,
            }
          : m
      );
      return { ...prev, milestones: next };
    });
  };

  const removeMilestone = (idx) => {
    setForm((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== idx),
    }));
  };

  const autoCalcProgress = () => {
    if (form.milestones.length === 0) return;
    const score = form.milestones.reduce((acc, m) => {
      if (m.status === 'done') return acc + 1;
      if (m.status === 'in_progress') return acc + 0.5;
      return acc;
    }, 0);
    const pct = Math.round((score / form.milestones.length) * 100);
    setForm((prev) => ({ ...prev, progressPercent: pct }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);

    try {
      const payload = {
        ...form,
        dueDate: form.dueDate || null,
        progressPercent: Number(form.progressPercent) || 0,
        payment: {
          ...form.payment,
          totalAmount: form.payment.totalAmount === '' ? 0 : Number(form.payment.totalAmount) || 0,
          amountPaid: form.payment.amountPaid === '' ? 0 : Number(form.payment.amountPaid) || 0,
        },
      };

      if (isEditing) {
        const res = await api.put(`/admin/projects/${project._id}`, payload);
        onSaved(res.data?.data);
      } else {
        const res = await api.post('/admin/projects', payload);
        onSaved(res.data?.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save project. Check all required fields.');
    } finally {
      setSaving(false);
    }
  };

  const handlePostUpdate = async () => {
    if (!isEditing || !newUpdateMsg.trim()) return;
    setPostingUpdate(true);
    setError('');
    try {
      const res = await api.post(`/admin/projects/${project._id}/updates`, {
        message: newUpdateMsg.trim(),
        previewUrl: newUpdateUrl.trim(),
      });
      setUpdates(res.data?.data?.updates || []);
      setNewUpdateMsg('');
      setNewUpdateUrl('');
      setNotice('Progress update posted to client timeline.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post progress update.');
    } finally {
      setPostingUpdate(false);
    }
  };

  const handleDeleteUpdate = async (updateId) => {
    if (!isEditing) return;
    try {
      const res = await api.delete(`/admin/projects/${project._id}/updates/${updateId}`);
      setUpdates(res.data?.data?.updates || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete update.');
    }
  };

  const balance = Math.max(
    0,
    (Number(form.payment.totalAmount) || 0) - (Number(form.payment.amountPaid) || 0)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-surface-darkCard">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {isEditing ? `Manage: ${project.title}` : 'Create New Client Project'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEditing
                ? `Assigned to ${project.clientEmail} ${project.clientId ? '· Account Linked' : '· Waiting for client signup'}`
                : 'Enter the client email—their account auto-links on signup.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-6 pt-3 dark:border-white/10 dark:bg-surface-dark/60">
          {[
            { id: 'details', label: 'Details & Progress' },
            { id: 'milestones', label: `Milestones (${form.milestones.length})` },
            { id: 'payment', label: 'Payment Card' },
            ...(isEditing ? [{ id: 'updates', label: `Updates (${updates.length})` }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-t-xl px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-brand-500 bg-white text-brand-600 dark:bg-surface-darkCard dark:text-brand-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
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

            {/* TAB 1: DETAILS */}
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Client A E-Commerce Website"
                    className="input-field"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Client Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.clientName}
                      onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                      placeholder="Client A"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Client Email * (used for isolated portal login)
                    </label>
                    <input
                      type="email"
                      required
                      value={form.clientEmail}
                      onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                      placeholder="clienta@example.com"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Project Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Scope, goals, and key deliverables..."
                    className="input-field resize-y"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Current Stage
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="input-field"
                    >
                      {PROJECT_STAGES.map((stage) => (
                        <option key={stage.value} value={stage.value}>
                          {stage.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Target Due Date
                    </label>
                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">Overall Progress</span>
                    <span className="text-brand-600 dark:text-brand-400">{form.progressPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={form.progressPercent}
                    onChange={(e) => setForm({ ...form, progressPercent: Number(e.target.value) })}
                    className="w-full accent-brand-600"
                  />
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Assigned Studio Members
                  </p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {memberOptions.map((member) => {
                      const checked = form.assignedMembers.includes(member.label);
                      return (
                        <button
                          key={member.label}
                          type="button"
                          onClick={() => toggleMember(member.label)}
                          className={`flex flex-col rounded-xl border p-3 text-left transition-all ${
                            checked
                              ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-300'
                              : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-surface-darkElevated dark:text-slate-300'
                          }`}
                        >
                          <span className="text-xs font-semibold">{member.label}</span>
                          <span className="mt-0.5 truncate text-[11px] opacity-75">{member.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MILESTONES */}
            {activeTab === 'milestones' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <ListChecks className="h-4 w-4 text-brand-500" />
                    Milestone Checklist
                  </div>
                  <button
                    type="button"
                    onClick={autoCalcProgress}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Auto-calculate Progress ({form.progressPercent}%)
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMilestone();
                      }
                    }}
                    placeholder="Add a milestone (e.g. Deploy staging preview)..."
                    className="input-field flex-1"
                  />
                  <button type="button" onClick={addMilestone} className="btn-primary shrink-0 px-4">
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>

                <div className="space-y-2.5">
                  {form.milestones.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-white/10">
                      No milestones added yet.
                    </p>
                  ) : (
                    form.milestones.map((m, idx) => {
                      const style = MILESTONE_STYLES[m.status] || MILESTONE_STYLES.pending;
                      return (
                        <div
                          key={m._id || idx}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${style.row}`}
                        >
                          <div className="flex items-center gap-2.5">
                            {m.status === 'done' ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            ) : m.status === 'in_progress' ? (
                              <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-sky-500" />
                            )}
                            <span className="text-sm font-medium text-slate-900 dark:text-white">
                              {m.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={m.status}
                              onChange={(e) => updateMilestoneStatus(idx, e.target.value)}
                              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold outline-none ${style.select}`}
                            >
                              <option value="pending" className="bg-white text-slate-900 dark:bg-surface-darkCard dark:text-slate-100">
                                Pending
                              </option>
                              <option value="in_progress" className="bg-white text-slate-900 dark:bg-surface-darkCard dark:text-slate-100">
                                In Progress
                              </option>
                              <option value="done" className="bg-white text-slate-900 dark:bg-surface-darkCard dark:text-slate-100">
                                Done
                              </option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removeMilestone(idx)}
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: PAYMENT CARD (PROVIDER-AGNOSTIC PLACEHOLDER) */}
            {activeTab === 'payment' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-brand-500/25 bg-brand-500/10 p-4 text-xs text-brand-700 dark:text-brand-300">
                  <div className="flex items-center gap-2 font-semibold">
                    <CreditCard className="h-4 w-4" />
                    Flexible / Provider-Agnostic Payment Card
                  </div>
                  <p className="mt-1 opacity-90">
                    Leave the payment link empty for now if you haven&apos;t chosen a provider—the
                    client will see a clean placeholder note until you paste any payment URL later.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <AmountSliderInput
                    label="Total Amount"
                    value={form.payment.totalAmount}
                    onChange={(val) =>
                      setForm({
                        ...form,
                        payment: { ...form.payment, totalAmount: val },
                      })
                    }
                    currency={form.payment.currency}
                    min={0}
                    max={10000}
                    step={100}
                    placeholder="Type amount or slide"
                  />

                  <AmountSliderInput
                    label="Amount Paid"
                    value={form.payment.amountPaid}
                    onChange={(val) =>
                      setForm({
                        ...form,
                        payment: { ...form.payment, amountPaid: val },
                      })
                    }
                    currency={form.payment.currency}
                    min={0}
                    max={Math.max(10000, Number(form.payment.totalAmount) || 10000)}
                    step={100}
                    placeholder="Type paid amount or slide"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Currency
                    </label>
                    <input
                      type="text"
                      value={form.payment.currency}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          payment: { ...form.payment, currency: e.target.value.toUpperCase() },
                        })
                      }
                      placeholder="USD"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Payment Status
                    </label>
                    <select
                      value={form.payment.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          payment: { ...form.payment, status: e.target.value },
                        })
                      }
                      className="input-field"
                    >
                      {PAYMENT_STATUSES.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-white/10 dark:bg-surface-darkElevated">
                      Balance Due:{' '}
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatMoney(balance, form.payment.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Client Payment Link (optional — leave blank for placeholder)
                  </label>
                  <input
                    type="url"
                    value={form.payment.paymentLink}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        payment: { ...form.payment, paymentLink: e.target.value },
                      })
                    }
                    placeholder="https://... (paste any future payment link here)"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Payment Note Shown to Client
                  </label>
                  <input
                    type="text"
                    value={form.payment.note}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        payment: { ...form.payment, note: e.target.value },
                      })
                    }
                    placeholder="e.g. Payment link will be shared once Milestone 1 is approved."
                    className="input-field"
                  />
                </div>
              </div>
            )}

            {/* TAB 4: LIVE UPDATES */}
            {activeTab === 'updates' && isEditing && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-surface-darkElevated/60">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Post Progress Update for {form.clientName}
                  </p>
                  <textarea
                    rows={3}
                    value={newUpdateMsg}
                    onChange={(e) => setNewUpdateMsg(e.target.value)}
                    placeholder="Share what the team completed today..."
                    className="input-field mt-2.5 resize-y"
                  />
                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="url"
                      value={newUpdateUrl}
                      onChange={(e) => setNewUpdateUrl(e.target.value)}
                      placeholder="Optional staging/preview link (https://...)"
                      className="input-field flex-1"
                    />
                    <button
                      type="button"
                      disabled={postingUpdate || !newUpdateMsg.trim()}
                      onClick={handlePostUpdate}
                      className="btn-primary shrink-0"
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      {postingUpdate ? 'Posting...' : 'Post Update'}
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {updates.length === 0 ? (
                    <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                      No progress updates posted yet.
                    </p>
                  ) : (
                    updates.map((upd) => (
                      <div
                        key={upd._id}
                        className="rounded-xl border border-slate-200 p-4 dark:border-white/10"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              {upd.authorName}{' '}
                              <span className="font-normal text-slate-400">
                                · {formatDate(upd.createdAt)}
                              </span>
                            </p>
                            <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                              {upd.message}
                            </p>
                            {upd.previewUrl && (
                              <a
                                href={upd.previewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
                              >
                                Preview Link
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteUpdate(upd._id)}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-white/10">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
