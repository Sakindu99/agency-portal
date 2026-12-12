import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CreditCard,
  FolderKanban,
  Inbox,
  Lock,
  Plus,
  RefreshCw,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { formatDate, formatMoney, getPaymentMeta, getStageMeta } from '../../utils/projectMeta';

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/overview');
      setOverview(res.data?.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="card-surface h-32 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-sm text-rose-600 dark:text-rose-400">{error || 'No data available.'}</p>
        <button type="button" onClick={loadOverview} className="btn-secondary mt-4">
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const { stats, recentProjects, recentInquiries } = overview;

  const statCards = [
    {
      label: 'Active Client Projects',
      value: stats.activeProjects,
      sub: `${stats.totalProjects} total · ${stats.completedProjects} completed`,
      icon: FolderKanban,
      accent: 'bg-brand-500/10 text-brand-600 dark:text-brand-400',
      to: '/admin/projects',
    },
    {
      label: 'Registered Clients',
      value: stats.totalClients,
      sub: `${stats.pendingPaymentsCount} project(s) with balance due`,
      icon: Users,
      accent: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
      to: '/admin/projects',
    },
    {
      label: 'Private Works Pipeline',
      value: stats.availableWorks + stats.upcomingWorks,
      sub: `${stats.availableWorks} available · ${stats.upcomingWorks} upcoming`,
      icon: Lock,
      accent: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      to: '/admin/works',
    },
    {
      label: 'New Inquiries',
      value: stats.newInquiries,
      sub: `${stats.totalInquiries} total · Balance ${formatMoney(stats.totalBalance)}`,
      icon: Inbox,
      accent: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      to: '/admin/inquiries',
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="card-surface group p-5 transition-all hover:border-brand-500/40"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Payment Summary Banner */}
      <div className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Studio Billing Snapshot (Placeholder / Manual Tracking)
            </p>
            <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-200">
              Total Billed: <span className="font-bold">{formatMoney(stats.totalBilled)}</span> ·
              Received:{' '}
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {formatMoney(stats.totalPaid)}
              </span>{' '}
              · Remaining:{' '}
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {formatMoney(stats.totalBalance)}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/projects" className="btn-primary text-xs">
            <Plus className="h-4 w-4" />
            New Client Project
          </Link>
          <Link to="/admin/works" className="btn-secondary text-xs">
            <Lock className="h-4 w-4" />
            Private Works Board
          </Link>
        </div>
      </div>

      {/* Recent Projects & Inquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Client Projects */}
        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Client Projects
            </h2>
            <Link
              to="/admin/projects"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
              No client projects yet. Create Client A&apos;s project from All Projects!
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {recentProjects.map((project) => {
                const stage = getStageMeta(project.status);
                const pay = getPaymentMeta(project.payment?.status);
                return (
                  <div
                    key={project._id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-surface-darkElevated/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {project.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {project.clientName} · {project.clientEmail}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${stage.badgeClass}`}>
                          {stage.label}
                        </span>
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${pay.badgeClass}`}>
                          {pay.label}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-500"
                          style={{ width: `${project.progressPercent || 0}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {project.progressPercent || 0}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Inquiries */}
        <div className="card-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Project Inquiries
            </h2>
            <Link
              to="/admin/inquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
            >
              Open inbox
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentInquiries.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
              No inquiries received from /contact yet.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {recentInquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-surface-darkElevated/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {inq.name}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        ({inq.projectType})
                      </span>
                    </p>
                    <span className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand-600 dark:text-brand-400">
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                    {inq.message}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {inq.email} · {formatDate(inq.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
