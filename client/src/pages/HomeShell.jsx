import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Database, Lock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { BRAND } from '../config/brand';
import api from '../services/api';

export default function HomeShell() {
  const [health, setHealth] = useState({ state: 'checking', database: 'checking' });

  useEffect(() => {
    let active = true;
    api
      .get('/health')
      .then((res) => {
        if (active) {
          setHealth({
            state: res.data?.status === 'ok' ? 'online' : 'degraded',
            database: res.data?.database || 'unknown',
          });
        }
      })
      .catch(() => {
        if (active) {
          setHealth({ state: 'offline', database: 'disconnected' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const isHealthy = health.state === 'online' && health.database === 'connected';

  return (
    <section className="relative overflow-hidden">
      {/* Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-72 max-w-3xl rounded-full bg-gradient-to-r from-brand-500/20 via-cyan-500/15 to-purple-500/20 blur-3xl"
      />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3.5 py-1 text-xs font-semibold text-brand-600 dark:text-brand-400">
            <Sparkles className="h-3.5 w-3.5" />
            Stage 1 Foundation Ready · Sleek Dark &amp; Clean Light Theme
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
            {BRAND.name}
          </h1>
          <p className="mt-5 text-lg text-slate-600 dark:text-slate-300">{BRAND.description}</p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/contact" className="btn-primary">
              Start a Project
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="btn-secondary">
              <Lock className="h-4 w-4" />
              Client Portal Login
            </Link>
          </div>

          {/* Live Stack Status Pill */}
          <div className="mt-8 inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-surface-darkCard dark:text-slate-300">
            <Database className="h-4 w-4 text-brand-500" />
            <span>API:</span>
            <span
              className={`font-semibold ${
                isHealthy
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {health.state}
            </span>
            <span className="text-slate-400">·</span>
            <span>MongoDB Atlas:</span>
            <span
              className={`font-semibold ${
                health.database === 'connected'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {health.database}
            </span>
          </div>
        </div>

        {/* Core Architecture Highlights */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="card-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              Isolated Client Portal
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Each client creates an account and tracks only their own project milestones, updates,
              and payment details.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              3-Member Team Admin
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Manage every client project, progress bar, inquiry, and your private Available &amp;
              Upcoming Works board.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              MERN Stack Architecture
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              MongoDB Atlas, Express.js, React, and Node.js with dark/light theming and clean
              modular routes.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
