import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  CreditCard,
  Globe,
  LayoutDashboard,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { BRAND, SERVICES, WORKFLOW_STEPS } from '../../config/brand';
import api from '../../services/api';

const SERVICE_ICONS = {
  websites: Globe,
  webapps: Code2,
  portals: LayoutDashboard,
  redesign: Palette,
};

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/public/portfolio', { params: { featured: 'true' } })
      .then((res) => {
        if (active) {
          setFeatured((res.data?.data || []).slice(0, 3));
        }
      })
      .catch(() => {
        if (active) setFeatured([]);
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-28 mx-auto h-80 max-w-4xl rounded-full bg-gradient-to-r from-brand-500/20 via-cyan-500/15 to-purple-500/20 blur-3xl"
        />

        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3.5 py-1 text-xs font-semibold text-brand-600 dark:text-brand-400">
              <Sparkles className="h-3.5 w-3.5" />
              3-Member Full-Stack Development Studio
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
              Websites &amp; Web Apps Built With{' '}
              <span className="bg-gradient-to-r from-brand-500 via-cyan-500 to-purple-500 bg-clip-text text-transparent">
                Full Transparency
              </span>
            </h1>

            <p className="mt-6 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {BRAND.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Link to="/contact" className="btn-primary px-6 py-3">
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary px-6 py-3">
                <Lock className="h-4 w-4" />
                Client Portal Login
              </Link>
            </div>
          </div>

          {/* Trust / Highlight Strip */}
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, label: '3 Direct Builders', sub: 'No middlemen—talk straight to the devs' },
              { icon: ShieldCheck, label: 'Isolated Client Portal', sub: 'Each client sees only their own work' },
              { icon: LayoutDashboard, label: 'Live Milestone Tracker', sub: 'Watch 0–100% progress in real time' },
              { icon: CreditCard, label: 'Clear Payment Card', sub: 'Dedicated status & link per project' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="card-surface flex items-start gap-3.5 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            What We Build
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            End-to-end engineering for modern teams &amp; founders
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            From sleek marketing sites to complex MERN dashboards, we design, develop, and ship production software.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SERVICES.map((service) => {
            const Icon = SERVICE_ICONS[service.id] || Code2;
            return (
              <div
                key={service.id}
                className="card-surface group p-6 transition-all hover:border-brand-500/40"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {service.description}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {service.highlights.map((tag) => (
                    <li
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-surface-darkElevated dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* How We Work — 4-Step Workflow */}
      <section className="border-y border-slate-200/70 bg-surface-lightMuted py-20 dark:border-white/10 dark:bg-surface-darkCard/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              How We Work
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
              Simple, structured, and visible at every step
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="card-surface p-6">
                <span className="font-display text-2xl font-bold text-brand-600 dark:text-brand-400">
                  {item.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Portfolio */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Featured Work
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
              Recent builds from our studio
            </h2>
          </div>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
          >
            View full portfolio
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingFeatured ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card-surface h-72 animate-pulse p-6" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="card-surface mt-10 p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            Portfolio showcase items will appear here once published from the Team Admin Dashboard.
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {featured.map((project) => (
              <article key={project._id} className="card-surface flex flex-col overflow-hidden">
                <div
                  className={`relative flex h-36 items-end bg-gradient-to-br ${
                    project.accentGradient || 'from-brand-500/25 via-cyan-500/15 to-purple-500/25'
                  } p-5`}
                >
                  <span className="rounded-full border border-white/20 bg-slate-950/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                    {project.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {project.clientType || 'Client Build'}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                    {project.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
                    {project.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(project.techStack || []).slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-white/5 dark:text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Client Portal Highlight & CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-600 via-indigo-700 to-slate-900 p-8 text-white shadow-glow sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                <Lock className="h-3.5 w-3.5" />
                Built-In Client Portal
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Already working with us? Track your project live.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100 sm:text-base">
                Every client gets a private account tied to their email—see your exact progress bar,
                completed milestones, staging previews, and payment status without ever exposing your
                project to anyone else.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-all hover:bg-indigo-50"
              >
                Create Client Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
              >
                Request a New Build
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
