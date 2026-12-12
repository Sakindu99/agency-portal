import { NavLink, Outlet } from 'react-router-dom';
import {
  Briefcase,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Lock,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_TABS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'All Projects', icon: FolderKanban },
  { to: '/admin/works', label: 'Works Board', icon: Lock, badge: 'Private' },
  { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox },
  { to: '/admin/portfolio', label: 'Portfolio', icon: Briefcase },
];

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Admin Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-0.5 text-xs font-semibold text-brand-600 dark:text-brand-400">
            <Shield className="h-3.5 w-3.5" />
            Team Admin Workspace (3 Members Only)
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Studio Operations Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-surface-lightMuted px-4 py-2.5 dark:border-white/10 dark:bg-surface-darkCard">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="text-xs">
            <p className="font-semibold text-slate-900 dark:text-white">{user?.fullName}</p>
            <p className="text-slate-500 dark:text-slate-400">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <nav className="mt-6 flex flex-wrap gap-2">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-surface-darkCard dark:text-slate-300 dark:hover:bg-white/5'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.badge && (
                <span className="rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wider dark:bg-white/15">
                  {tab.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Active Admin Page */}
      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
