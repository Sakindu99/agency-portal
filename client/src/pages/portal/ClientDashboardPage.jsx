import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FolderKanban,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDate, formatMoney, getPaymentMeta, getStageMeta } from '../../utils/projectMeta';

export default function ClientDashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [summary, setSummary] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalBalance: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/portal/projects');
      setProjects(res.data?.data || []);
      if (res.data?.summary) {
        setSummary(res.data.summary);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your projects right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private Client Portal · Only Your Projects
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Welcome back, {user?.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Signed in as <span className="font-medium">{user?.email}</span>
          </p>
        </div>

        <button type="button" onClick={loadProjects} className="btn-secondary self-start sm:self-auto">
          <RefreshCw className="h-4 w-4" />
          Refresh Progress
        </button>
      </div>

      {/* Summary Strip */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'My Projects',
            value: summary.totalProjects,
            icon: FolderKanban,
            accent: 'bg-brand-500/10 text-brand-600 dark:text-brand-400',
          },
          {
            label: 'In Progress',
            value: summary.activeProjects,
            icon: Clock,
            accent: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
          },
          {
            label: 'Completed',
            value: summary.completedProjects,
            icon: CheckCircle2,
            accent: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
          },
          {
            label: 'Total Balance Due',
            value: formatMoney(summary.totalBalance),
            icon: CreditCard,
            accent: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Client Projects Grid */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your Assigned Projects</h2>

        {loading ? (
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div key={n} className="card-surface h-60 animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="card-surface mt-4 p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
              <FolderKanban className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
              No projects linked to {user?.email} yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Once our team creates a project using your email address, it will automatically appear
              here with your live progress tracker and payment details.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={loadProjects} className="btn-secondary">
                <RefreshCw className="h-4 w-4" />
                Check Again
              </button>
              <Link to="/contact" className="btn-primary">
                Request a New Project
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            {projects.map((project) => {
              const stage = getStageMeta(project.status);
              const pay = getPaymentMeta(project.payment?.status);
              const doneMilestones = (project.milestones || []).filter((m) => m.status === 'done').length;
              const totalMilestones = (project.milestones || []).length;
              const balance = Math.max(
                0,
                (Number(project.payment?.totalAmount) || 0) -
                  (Number(project.payment?.amountPaid) || 0)
              );

              return (
                <div
                  key={project._id}
                  className="card-surface flex flex-col p-6 transition-all hover:border-brand-500/40"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stage.badgeClass}`}
                      >
                        {stage.label}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${pay.badgeClass}`}
                      >
                        {pay.label}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                      {project.progressPercent || 0}% Complete
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                    {project.title}
                  </h3>
                  {project.description && (
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
                      {project.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="mt-5">
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 via-indigo-500 to-cyan-500 transition-all duration-500"
                        style={{ width: `${project.progressPercent || 0}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {doneMilestones} of {totalMilestones} milestones completed
                      </span>
                      <span>
                        Balance: {formatMoney(balance, project.payment?.currency)}
                      </span>
                    </div>
                  </div>

                  {/* Meta & CTA */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-white/10">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Due {formatDate(project.dueDate)}
                      </span>
                      {project.assignedMembers?.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {project.assignedMembers.length} builder(s)
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/portal/projects/${project._id}`}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      Open Tracker
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
