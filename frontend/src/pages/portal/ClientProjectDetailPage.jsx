import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  ExternalLink,
  ListChecks,
  Lock,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import {
  PROJECT_STAGES,
  formatDate,
  formatMoney,
  getPaymentMeta,
  getStageMeta,
} from '../../utils/projectMeta';

export default function ClientProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  const loadProject = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setError('');
    try {
      const res = await api.get(`/portal/projects/${id}`);
      setProject(res.data?.data || null);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setError(err.response?.data?.message || 'Unable to load project details.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="card-surface h-48 animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card-surface h-80 animate-pulse lg:col-span-2" />
          <div className="card-surface h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="card-surface p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
            Project Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This project does not exist or is not assigned to your client account.
          </p>
          <div className="mt-6">
            <Link to="/portal" className="btn-primary">
              <ArrowLeft className="h-4 w-4" />
              Back to My Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="card-surface p-10">
          <p className="text-sm text-rose-600 dark:text-rose-400">{error || 'Something went wrong.'}</p>
          <button type="button" onClick={loadProject} className="btn-secondary mt-4">
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const stage = getStageMeta(project.status);
  const pay = getPaymentMeta(project.payment?.status);
  const activeStageIndex = Math.max(
    0,
    PROJECT_STAGES.findIndex((s) => s.value === project.status)
  );

  const totalAmount = Number(project.payment?.totalAmount) || 0;
  const amountPaid = Number(project.payment?.amountPaid) || 0;
  const balanceDue = Math.max(0, totalAmount - amountPaid);
  const currency = project.payment?.currency || 'USD';
  const paidPercent = totalAmount > 0 ? Math.min(100, Math.round((amountPaid / totalAmount) * 100)) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/portal"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Projects
        </Link>

        <button type="button" onClick={loadProject} className="btn-secondary px-3.5 py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Hero Progress Header Card */}
      <div className="card-surface mt-5 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${stage.badgeClass}`}>
                Stage: {stage.label}
              </span>
              <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${pay.badgeClass}`}>
                Payment: {pay.label}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {project.title}
            </h1>
            {project.description && (
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {project.description}
              </p>
            )}
          </div>

          <div className="shrink-0 rounded-2xl border border-brand-500/25 bg-brand-500/10 px-5 py-3 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Progress
            </p>
            <p className="font-display text-3xl font-bold text-brand-600 dark:text-brand-300">
              {project.progressPercent || 0}%
            </p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6">
          <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 via-indigo-500 to-cyan-500 transition-all duration-500"
              style={{ width: `${project.progressPercent || 0}%` }}
            />
          </div>
        </div>

        {/* 5-Stage Visual Pipeline */}
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {PROJECT_STAGES.map((s, idx) => {
            const isPast = idx < activeStageIndex || project.status === 'completed';
            const isCurrent = idx === activeStageIndex && project.status !== 'completed';
            return (
              <div
                key={s.value}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  isPast
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : isCurrent
                      ? 'border-brand-500/40 bg-brand-500/15 text-brand-700 dark:text-brand-300'
                      : 'border-slate-200/80 bg-slate-50/70 text-slate-400 dark:border-white/10 dark:bg-surface-darkElevated/40 dark:text-slate-500'
                }`}
              >
                {isPast ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : isCurrent ? (
                  <Clock className="h-4 w-4 shrink-0" />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="truncate">{s.label}</span>
              </div>
            );
          })}
        </div>

        {/* Project Meta Strip */}
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200/80 pt-4 text-xs text-slate-600 dark:border-white/10 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-500" />
            Target Delivery: <strong className="text-slate-900 dark:text-white">{formatDate(project.dueDate)}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 text-brand-500" />
            Assigned Builders:{' '}
            <strong className="text-slate-900 dark:text-white">
              {project.assignedMembers?.length > 0 ? project.assignedMembers.join(', ') : 'Studio Team'}
            </strong>
          </span>
          <span>Last Updated: {formatDate(project.updatedAt)}</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left Column: Milestones + Updates Feed */}
        <div className="space-y-8 lg:col-span-2">
          {/* Milestones Card */}
          <div className="card-surface p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-brand-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Milestone Tracker
                </h2>
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {(project.milestones || []).filter((m) => m.status === 'done').length} /{' '}
                {(project.milestones || []).length} Done
              </span>
            </div>

            {(!project.milestones || project.milestones.length === 0) ? (
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                Your studio team will post project milestones here shortly.
              </p>
            ) : (
              <ol className="mt-5 space-y-3">
                {project.milestones.map((m, idx) => {
                  const isDone = m.status === 'done';
                  const isActive = m.status === 'in_progress';
                  return (
                    <li
                      key={m._id || idx}
                      className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                        isDone
                          ? 'border-emerald-500/25 bg-emerald-500/5'
                          : isActive
                            ? 'border-brand-500/35 bg-brand-500/5'
                            : 'border-slate-200/80 bg-slate-50/50 dark:border-white/10 dark:bg-surface-darkElevated/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {isDone ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          ) : isActive ? (
                            <Clock className="h-5 w-5 text-brand-500" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-300 dark:text-slate-600" />
                          )}
                        </div>
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              isDone
                                ? 'text-slate-900 dark:text-white'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {idx + 1}. {m.title}
                          </p>
                          {isDone && m.completedAt && (
                            <p className="mt-0.5 text-xs text-emerald-600 dark:text-emerald-400">
                              Completed {formatDate(m.completedAt)}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isDone
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : isActive
                              ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400'
                              : 'bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                        }`}
                      >
                        {isDone ? 'Completed' : isActive ? 'In Progress' : 'Upcoming'}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Updates & Deliverables Feed */}
          <div className="card-surface p-6">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-brand-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Team Updates &amp; Preview Links
              </h2>
            </div>

            {(!project.updates || project.updates.length === 0) ? (
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                No status updates posted yet—check back soon for staging links and progress notes.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {project.updates.map((upd) => (
                  <div
                    key={upd._id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-surface-darkElevated/50"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {upd.authorName}
                      </span>
                      <span className="text-slate-400">{formatDate(upd.createdAt)}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {upd.message}
                    </p>
                    {upd.previewUrl && (
                      <a
                        href={upd.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary mt-3 px-3.5 py-2 text-xs"
                      >
                        Open Staging / Preview Link
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Dedicated Payment Card */}
        <div className="space-y-6">
          <div className="card-surface sticky top-24 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-brand-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Project Payment
                </h2>
              </div>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${pay.badgeClass}`}>
                {pay.label}
              </span>
            </div>

            <div className="mt-5 space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm dark:border-white/10 dark:bg-surface-darkElevated/60">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Total Amount</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatMoney(totalAmount, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Amount Paid</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatMoney(amountPaid, currency)}
                </span>
              </div>
              <div className="border-t border-slate-200/80 pt-3 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Balance Due
                  </span>
                  <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {formatMoney(balanceDue, currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment progress bar */}
            {totalAmount > 0 && (
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Payment Progress</span>
                  <span>{paidPercent}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${paidPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Payment Action or Provider-Agnostic Placeholder */}
            <div className="mt-5">
              {project.payment?.status === 'paid' ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Paid in Full — Thank You!
                </div>
              ) : project.payment?.paymentLink ? (
                <a
                  href={project.payment.paymentLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full py-3"
                >
                  Pay Now
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center dark:border-white/15 dark:bg-surface-darkElevated/40">
                  <Lock className="mx-auto h-5 w-5 text-slate-400" />
                  <p className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Payment Link Pending
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {project.payment?.note ||
                      'Your personal payment link will appear here once shared by our studio team.'}
                  </p>
                </div>
              )}
            </div>

            {project.payment?.paymentLink && project.payment?.note && (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {project.payment.note}
              </p>
            )}

            <div className="mt-6 border-t border-slate-200/80 pt-4 text-center dark:border-white/10">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Questions about this build?{' '}
                <Link
                  to="/contact"
                  className="font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
                >
                  Message our team
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
