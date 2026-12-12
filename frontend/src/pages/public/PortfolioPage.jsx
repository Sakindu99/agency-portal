import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, FolderKanban, RefreshCw } from 'lucide-react';
import api from '../../services/api';

const CATEGORIES = ['All', 'Web App', 'E-Commerce', 'SaaS Dashboard', 'Brand Website', 'Other'];

export default function PortfolioPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPortfolio = async (selectedCategory) => {
    setLoading(true);
    setError('');
    try {
      const params = selectedCategory && selectedCategory !== 'All' ? { category: selectedCategory } : {};
      const res = await api.get('/public/portfolio', { params });
      setItems(res.data?.data || []);
    } catch {
      setError('Could not load portfolio items right now. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio(category);
  }, [category]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Selected Work
          </p>
          <h1 className="mt-2 text-4xl font-bold text-slate-900 dark:text-white sm:text-5xl">
            Our Portfolio
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            A curated showcase of web apps, storefronts, and custom platforms built by our 3-member
            studio.
          </p>
        </div>

        <Link to="/contact" className="btn-primary self-start md:self-auto">
          Request a Similar Build
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-10 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-surface-darkCard dark:text-slate-300 dark:hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card-surface h-80 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="card-surface mt-10 p-8 text-center">
          <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
          <button
            type="button"
            onClick={() => fetchPortfolio(category)}
            className="btn-secondary mt-4"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface mt-10 p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
            No published builds in &ldquo;{category}&rdquo; yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Try switching categories or contact us to discuss a custom project.
          </p>
          {category !== 'All' && (
            <button
              type="button"
              onClick={() => setCategory('All')}
              className="btn-secondary mt-5"
            >
              Show All Projects
            </button>
          )}
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item._id}
              className="card-surface flex flex-col overflow-hidden transition-all hover:border-brand-500/40"
            >
              <div
                className={`relative flex h-44 items-end justify-between bg-gradient-to-br ${
                  item.accentGradient || 'from-brand-500/25 via-cyan-500/20 to-purple-500/25'
                } p-5`}
              >
                <span className="rounded-full border border-white/20 bg-slate-950/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                  {item.category}
                </span>
                {item.featured && (
                  <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Featured
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.clientType || 'Client Project'}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.summary}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {(item.techStack || []).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-surface-darkElevated dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-white/10">
                  {item.liveUrl ? (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
                    >
                      Visit Live Project
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Private client deployment · Available on request
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
