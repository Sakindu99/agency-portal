import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  Edit3,
  FolderKanban,
  Link2,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import ProjectEditorModal from '../../components/admin/ProjectEditorModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  PAYMENT_STATUSES,
  PROJECT_STAGES,
  formatDate,
  formatMoney,
  getPaymentMeta,
  getStageMeta,
} from '../../utils/projectMeta';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [teamAdmins, setTeamAdmins] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, teamRes] = await Promise.all([
        api.get('/admin/projects', {
          params: {
            search: search.trim() || undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            paymentStatus: paymentFilter !== 'all' ? paymentFilter : undefined,
          },
        }),
        api.get('/admin/team'),
      ]);
      setProjects(projRes.data?.data || []);
      setTeamAdmins(teamRes.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load client projects.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, paymentFilter]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/projects/${deletingProject._id}`);
      setProjects((prev) => prev.filter((p) => p._id !== deletingProject._id));
      setDeletingProject(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            All Client Projects ({projects.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage Client A, Client B, and every active studio build in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          New Client Project
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface grid items-center gap-3 p-4 sm:grid-cols-4">
        <div className="relative flex items-center sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project title, client name, or email..."
            className="input-field pl-10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="all">All Stages</option>
          {PROJECT_STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="input-field"
        >
          <option value="all">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Projects List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card-surface h-36 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
            No client projects found
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Add your first project for Client A—when they sign up using their email, only their
            project appears in their portal.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
            className="btn-primary mt-5"
          >
            <Plus className="h-4 w-4" />
            Create First Project
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => {
            const stage = getStageMeta(project.status);
            const pay = getPaymentMeta(project.payment?.status);
            const doneMilestones = (project.milestones || []).filter((m) => m.status === 'done').length;
            const totalMilestones = (project.milestones || []).length;

            return (
              <div key={project._id} className="card-surface p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {project.title}
                      </h3>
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

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Client: {project.clientName}
                      </span>
                      <span>{project.clientEmail}</span>
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                        {project.clientId ? 'Portal Linked' : 'Awaiting Client Signup'}
                      </span>
                    </div>

                    {project.description && (
                      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                        {project.description}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProject(project);
                        setModalOpen(true);
                      }}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingProject(project)}
                      className="inline-flex items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
                      title="Delete Project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Progress & Meta Row */}
                <div className="mt-5 grid gap-4 border-t border-slate-200/80 pt-4 dark:border-white/10 md:grid-cols-3">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">
                        Progress ({doneMilestones}/{totalMilestones} milestones)
                      </span>
                      <span className="text-brand-600 dark:text-brand-400">
                        {project.progressPercent || 0}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-500"
                        style={{ width: `${project.progressPercent || 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      Billing:{' '}
                      {formatMoney(project.payment?.amountPaid, project.payment?.currency)} /{' '}
                      {formatMoney(project.payment?.totalAmount, project.payment?.currency)}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1">
                      <Link2 className="h-3.5 w-3.5 text-brand-500" />
                      {project.payment?.paymentLink ? 'Payment link attached' : 'Placeholder payment card'}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-400 md:items-end">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      Due: {formatDate(project.dueDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      {project.assignedMembers?.length > 0
                        ? project.assignedMembers.join(', ')
                        : 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <ProjectEditorModal
          project={editingProject}
          teamAdmins={teamAdmins}
          onClose={() => {
            setModalOpen(false);
            setEditingProject(null);
          }}
          onSaved={() => {
            setModalOpen(false);
            setEditingProject(null);
            loadProjects();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingProject)}
        title="Delete Client Project"
        message={
          deletingProject
            ? `Permanently delete "${deletingProject.title}" for ${deletingProject.clientName}? This removes all milestones, updates, and payment records for this project.`
            : ''
        }
        confirmLabel="Delete Project"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeletingProject(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
