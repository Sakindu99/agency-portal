export const PROJECT_STAGES = [
  { value: 'discovery', label: 'Discovery', badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30' },
  { value: 'design', label: 'Design', badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30' },
  { value: 'development', label: 'Development', badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30' },
  { value: 'testing', label: 'Testing & QA', badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  { value: 'completed', label: 'Completed', badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
];

export const PAYMENT_STATUSES = [
  { value: 'unpaid', label: 'Unpaid', badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' },
  { value: 'partial', label: 'Partial Paid', badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  { value: 'paid', label: 'Paid', badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
];

export const PRIORITY_META = {
  low: { label: 'Low', badgeClass: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30' },
  medium: { label: 'Medium', badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  high: { label: 'High', badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' },
};

export function getStageMeta(status) {
  return PROJECT_STAGES.find((s) => s.value === status) || PROJECT_STAGES[0];
}

export function getPaymentMeta(status) {
  return PAYMENT_STATUSES.find((s) => s.value === status) || PAYMENT_STATUSES[0];
}

export function formatMoney(amount = 0, currency = 'USD') {
  const num = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `${currency || 'USD'} ${num.toLocaleString()}`;
  }
}

export function formatDate(dateVal) {
  if (!dateVal) return '—';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function parseBudgetEstimate(rawBudget) {
  if (!rawBudget) return '';
  const nums = String(rawBudget)
    .replace(/,/g, '')
    .match(/\d+/g)
    ?.map(Number)
    .filter((n) => !Number.isNaN(n));
  if (!nums || nums.length === 0) return '';
  if (nums.length >= 2) {
    return Math.round(((nums[0] + nums[1]) / 2) / 100) * 100;
  }
  return nums[0];
}

