export default function MetricPill({ label, value, tone = "neutral" }) {
  const tones = {
    neutral: "bg-slate-200/70 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    success: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    warning: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
    danger: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    primary: "bg-primary/15 text-primary dark:text-indigo-300",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${tones[tone] || tones.neutral}`}>
      {label}: {value}
    </span>
  );
}
