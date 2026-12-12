import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../../config/brand';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-surface-lightMuted dark:border-white/10 dark:bg-surface-darkCard/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 text-white">
                <Layers className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                {BRAND.name}
              </span>
            </div>
            <p className="max-w-xs text-sm text-slate-600 dark:text-slate-400">
              {BRAND.tagline}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/login"
                  className="text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
                >
                  Client Portal Login
                </Link>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
                >
                  Create Client Account
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
                >
                  Team Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. Built by our 3-member studio.
          </p>
          <p>{BRAND.email}</p>
        </div>
      </div>
    </footer>
  );
}
