import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Clock, Lock, Mail, MapPin, Send, Sparkles } from 'lucide-react';
import { BRAND } from '../../config/brand';
import api from '../../services/api';

const PROJECT_TYPES = [
  'Full-Stack Website',
  'Custom Web Application',
  'E-Commerce Store',
  'Client Portal / Dashboard',
  'UI/UX Redesign',
  'Other',
];

const BUDGET_RANGES = [
  'Under $500',
  '$500 – $1,500',
  '$1,500 – $5,000',
  '$5,000+',
  'To be discussed',
];

const INITIAL_FORM = {
  name: '',
  email: '',
  projectType: PROJECT_TYPES[0],
  budgetRange: 'To be discussed',
  timeline: '',
  message: '',
};

export default function ContactPage() {
  const location = useLocation();
  const [form, setForm] = useState(INITIAL_FORM);
  const [prefilledFromChat, setPrefilledFromChat] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    const prefill = location.state?.prefill;
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        name: prefill.name || prev.name,
        email: prefill.email || prev.email,
        projectType: PROJECT_TYPES.includes(prefill.projectType)
          ? prefill.projectType
          : prev.projectType,
        message: prefill.message || prev.message,
      }));
      setPrefilledFromChat(Boolean(prefill.fromChat));
      setSubmittedData(null);
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.message.trim().length < 10) {
      setError('Please describe your project in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/public/inquiries', form);
      setSubmittedData(res.data?.data || { name: form.name, projectType: form.projectType });
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Something went wrong while sending your inquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-5">
        {/* Left Info Column */}
        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Start a Project
          </p>
          <h1 className="mt-2 text-4xl font-bold text-slate-900 dark:text-white">
            Tell us what you want to build
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Share your idea, goals, and rough timeline. Your request goes straight into our
            3-member team inbox—no spam, no automated sales loops.
          </p>

          <div className="mt-8 space-y-4">
            <div className="card-surface flex items-center gap-3.5 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Direct Email</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{BRAND.email}</p>
              </div>
            </div>

            <div className="card-surface flex items-center gap-3.5 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Response Time</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {BRAND.responseTime}
                </p>
              </div>
            </div>

            <div className="card-surface flex items-center gap-3.5 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Availability</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {BRAND.location}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200/80 bg-surface-lightMuted p-5 dark:border-white/10 dark:bg-surface-darkCard/60">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Lock className="h-4 w-4 text-brand-500" />
              Already a client?
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Sign in to your private Client Portal to check live project progress, milestones, and
              payment status.
            </p>
            <Link
              to="/login"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
            >
              Go to Client Login →
            </Link>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-3">
          <div className="card-surface p-6 sm:p-8">
            {submittedData ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
                  Request Received!
                </h2>
                <p className="mx-auto mt-2.5 max-w-md text-sm text-slate-600 dark:text-slate-300">
                  Thanks <span className="font-semibold">{submittedData.name}</span>—our team has
                  logged your <span className="font-semibold">{submittedData.projectType}</span>{' '}
                  inquiry and will get back to you shortly.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="btn-secondary"
                  >
                    Send Another Request
                  </button>
                  <Link to="/portfolio" className="btn-primary">
                    Explore Portfolio
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Project Inquiry Form
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Fields marked with * are required.
                  </p>
                </div>

                {prefilledFromChat && (
                  <div className="flex items-center gap-2 rounded-xl border border-brand-500/30 bg-brand-500/10 px-4 py-3 text-xs font-medium text-brand-700 dark:text-brand-300">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    Pre-filled from your Website AI chat! Feel free to review or edit before
                    submitting.
                  </div>
                )}

                {error && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                    {error}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Your Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Alex Perera"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="alex@company.com"
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="projectType"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Project Type *
                    </label>
                    <select
                      id="projectType"
                      name="projectType"
                      value={form.projectType}
                      onChange={handleChange}
                      className="input-field"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="budgetRange"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Estimated Budget
                    </label>
                    <select
                      id="budgetRange"
                      name="budgetRange"
                      value={form.budgetRange}
                      onChange={handleChange}
                      className="input-field"
                    >
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="timeline"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Target Timeline (optional)
                  </label>
                  <input
                    id="timeline"
                    name="timeline"
                    type="text"
                    value={form.timeline}
                    onChange={handleChange}
                    placeholder="e.g. 3–4 weeks, or launching next month"
                    className="input-field"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Project Details *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us what you want built, key pages/features, and any reference links..."
                    className="input-field resize-y"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending Request...' : 'Submit Project Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
