import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Layers, LayoutDashboard, Lock, LogOut, Menu, Shield, X } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../../config/brand';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-brand-600 dark:text-brand-400'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
    }`;

  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-cyan-500 text-white shadow-glow">
            <Layers className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {BRAND.name}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={(args) => `${navLinkClass(args)} whitespace-nowrap`}
              end={item.to === '/'}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link
                to={isAdmin ? '/admin' : '/portal'}
                className="btn-primary px-4 py-2 text-xs sm:text-sm"
              >
                {isAdmin ? <Shield className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
                {isAdmin ? 'Admin Dashboard' : 'My Portal'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title={`Signed in as ${user?.email}`}
                className="btn-secondary px-3.5 py-2 text-xs sm:text-sm"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                <Lock className="h-4 w-4" />
                Client Login
              </Link>
              <Link to="/contact" className="btn-primary">
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-white/10 dark:bg-surface-darkElevated dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-white/10 dark:bg-surface-dark lg:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-200 pt-4 dark:border-white/10">
            {isAuthenticated ? (
              <>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Signed in as <span className="font-semibold text-slate-900 dark:text-white">{user?.fullName}</span> ({user?.role})
                </p>
                <Link
                  to={isAdmin ? '/admin' : '/portal'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  {isAdmin ? <Shield className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
                  {isAdmin ? 'Admin Dashboard' : 'My Portal'}
                </Link>
                <button type="button" onClick={handleLogout} className="btn-secondary w-full">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                  <Lock className="h-4 w-4" />
                  Client Login
                </Link>
                <Link to="/contact" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
