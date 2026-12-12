import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightCircle, CheckCheck, Inbox, Mail, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AmountSliderInput from '../../components/common/AmountSliderInput';
import { formatDate, parseBudgetEstimate } from '../../utils/projectMeta';

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Sleek Convert Inquiry Modal state
  const [convertingInq, setConvertingInq] = useState(null);
  const [convertForm, setConvertForm] = useState({ title: '', totalAmount: '', currency: 'USD' });
  const [converting, setConverting] = useState(false);

  // Sleek Delete Confirm Dialog state
  const [deletingInq, setDeletingInq] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/inquiries', {
        params: statusFilter !== 'all' ? { status: statusFilter } : undefined,
      });
      setInquiries(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load inquiries.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/inquiries/${id}`, { status });
      loadInquiries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update inquiry status.');
    }
  };

  const openConvertModal = (inq) => {
    setConvertingInq(inq);
    setConvertForm({
      title: `${inq.projectType} — ${inq.name}`,
      totalAmount: parseBudgetEstimate(inq.budgetRange),
      currency: 'USD',
    });
  };

  const handleConfirmConvert = async (e) => {
    e.preventDefault();
    if (!convertingInq) return;
    setConverting(true);
    setError('');
    try {
      await api.post(`/admin/inquiries/${convertingInq._id}/convert`, {
        title: convertForm.title,
        totalAmount: convertForm.totalAmount === '' ? 0 : Number(convertForm.totalAmount),
        currency: convertForm.currency,
      });
      setNotice(`Converted ${convertingInq.name}'s inquiry into an active Client Project!`);
      setConvertingInq(null);
      loadInquiries();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not convert inquiry.');
    } finally {
      setConverting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingInq) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/inquiries/${deletingInq._id}`);
      setInquiries((prev) => prev.filter((i) => i._id !== deletingInq._id));
      setDeletingInq(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete inquiry.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Contact Inquiries Inbox ({inquiries.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Requests submitted through your public /contact page—convert any lead into an active
            project with confirmed budget.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'new', 'reviewed', 'converted'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition-all ${
                statusFilter === st
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-surface-darkCard dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}
      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <span>{notice}</span>
          <Link to="/admin/projects" className="text-xs font-semibold underline">
            View in All Projects →
          </Link>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="card-surface h-32 animate-pulse" />
          ))}
        </div>
      ) : inquiries.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <Inbox className="mx-auto h-8 w-8 text-brand-500" />
          <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Inbox is clear
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            No inquiries match this filter right now.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div key={inq._id} className="card-surface p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {inq.name}
                    </h3>
                    <span className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                      {inq.projectType}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        inq.status === 'new'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : inq.status === 'converted'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Mail className="h-3.5 w-3.5" />
                    {inq.email} · Budget: {inq.budgetRange || 'TBD'} · Timeline:{' '}
                    {inq.timeline || 'Flexible'} · {formatDate(inq.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {inq.status === 'new' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(inq._id, 'reviewed')}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark Reviewed
                    </button>
                  )}
                  {inq.status !== 'converted' && (
                    <button
                      type="button"
                      onClick={() => openConvertModal(inq)}
                      className="btn-primary px-3.5 py-1.5 text-xs"
                    >
                      <ArrowRightCircle className="h-3.5 w-3.5" />
                      Convert to Project
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeletingInq(inq)}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
                    title="Delete Inquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700 dark:border-white/10 dark:bg-surface-darkElevated/50 dark:text-slate-300">
                {inq.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Sleek Convert Inquiry to Client Project Modal */}
      {convertingInq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => !converting && setConvertingInq(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-surface-darkCard"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-400">
                  <ArrowRightCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Convert Inquiry to Client Project
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Client: {convertingInq.name} ({convertingInq.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={converting}
                onClick={() => setConvertingInq(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmConvert} className="space-y-4 p-6">
              <div className="rounded-xl border border-brand-500/25 bg-brand-500/10 p-3.5 text-xs text-brand-700 dark:text-brand-300">
                This will create a new active project in <strong>All Projects</strong> with 4 starter
                milestones, auto-link it to <strong>{convertingInq.email}</strong>, and mark this
                inquiry as <strong>Converted</strong>. Client&apos;s submitted range:{' '}
                <strong>{convertingInq.budgetRange || 'To be discussed'}</strong>.
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={convertForm.title}
                  onChange={(e) => setConvertForm({ ...convertForm, title: e.target.value })}
                  className="input-field"
                />
              </div>

              <AmountSliderInput
                label="Confirmed Project Budget"
                value={convertForm.totalAmount}
                onChange={(val) => setConvertForm({ ...convertForm, totalAmount: val })}
                currency={convertForm.currency}
                min={0}
                max={10000}
                step={100}
                placeholder="Type exact amount or drag slider"
              />

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={converting}
                  onClick={() => setConvertingInq(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={converting} className="btn-primary">
                  <ArrowRightCircle className="h-4 w-4" />
                  {converting ? 'Converting...' : 'Create Client Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sleek Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deletingInq)}
        title="Delete Inquiry"
        message={
          deletingInq
            ? `Are you sure you want to permanently remove the inquiry from ${deletingInq.name}?`
            : ''
        }
        confirmLabel="Delete Inquiry"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeletingInq(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
