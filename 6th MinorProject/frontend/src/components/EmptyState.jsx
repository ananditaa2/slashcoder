export default function EmptyState({ title, description }) {
  return (
    <div className="glass rounded-2xl border border-dashed border-slate-300/60 px-6 py-16 text-center dark:border-slate-700/60">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-300">
        {description}
      </p>
    </div>
  );
}
