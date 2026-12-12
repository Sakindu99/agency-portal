import { useCallback, useEffect, useState } from 'react';
import { ArrowRightCircle, CheckCheck, Inbox, Mail, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { formatDate } from '../../utils/projectMeta';

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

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

  const handleConvert = async (inq) => {
    if (!window.confirm(`Convert "${inq.projectType}" from ${inq.name} into an active Client Project?`)) {
      return;
    }
    try {
      await api.post(`/admin/inquiries/${inq._id}/convert`);
      setNotice(`Converted ${inq.name}'s inquiry into a Client Project!`);
      loadInquiries();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not convert inquiry.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inquiry permanently?')) return;
    try {
      await api.delete(`/admin/inquiries/${id}`);
      setInquiries((prev) => prev.filter((i) => i._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete inquiry.');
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
            project in one click.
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
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          {notice}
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
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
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
                      onClick={() => handleConvert(inq)}
                      className="btn-primary px-3.5 py-1.5 text-xs"
                    >
                      <ArrowRightCircle className="h-3.5 w-3.5" />
                      Convert to Project
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(inq._id)}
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
    </div>
  );
}
