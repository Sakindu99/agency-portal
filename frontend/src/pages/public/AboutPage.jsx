import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Code2, Layers, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { BRAND, TEAM_MEMBERS, TECH_STACK } from '../../config/brand';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Intro Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          About {BRAND.name}
        </p>
        <h1 className="mt-2 text-4xl font-bold text-slate-900 dark:text-white sm:text-5xl">
          Three engineers. Zero fluff. Direct collaboration from day one.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
          Instead of handing your project off through layers of account managers, all three of us
          design, architect, and build your product directly—giving you faster iterations, cleaner
          code, and complete visibility inside your private Client Portal.
        </p>
      </div>

      {/* Studio Pillars */}
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Users,
            title: 'Tight-Knit 3-Person Squad',
            desc: 'Backend, frontend, and product engineering work side-by-side so nothing gets lost in translation.',
          },
          {
            icon: ShieldCheck,
            title: 'Private Client Transparency',
            desc: 'Every client logs into an isolated workspace showing live progress, milestones, and payment status.',
          },
          {
            icon: Sparkles,
            title: 'Modern, Maintainable Stack',
            desc: 'We build clean MERN stack applications with responsive dark/light interfaces ready to scale.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card-surface p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Meet the 3 Team Members */}
      <section className="mt-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Our Team
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
              Meet the 3 builders behind every project
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Placeholder profiles · customizable anytime in <code>src/config/brand.js</code>
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TEAM_MEMBERS.map((member) => (
            <div key={member.id} className="card-surface flex flex-col p-6">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${member.accent} font-display text-lg font-bold text-white shadow-sm`}
                >
                  {member.initials}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
                    {member.role}
                  </p>
                </div>
              </div>

              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {member.bio}
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-4 dark:border-white/10">
                {member.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-surface-darkElevated dark:text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Tech Stack */}
      <section className="mt-20">
        <div className="card-surface p-8 sm:p-10">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-brand-500" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Core Tech Stack</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Production-proven technologies we rely on to deliver fast, secure applications.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TECH_STACK.map((tech) => (
              <div
                key={tech.name}
                className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-surface-darkElevated/60"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{tech.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tech.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-2xl border border-slate-200/80 bg-surface-lightMuted p-8 text-center dark:border-white/10 dark:bg-surface-darkCard sm:flex-row sm:text-left">
        <div className="flex items-center gap-4">
          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 sm:flex">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Have a website or app idea in mind?
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Send us the details and we&apos;ll get back to you with a clear plan.
            </p>
          </div>
        </div>
        <Link to="/contact" className="btn-primary shrink-0">
          Start a Project
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
