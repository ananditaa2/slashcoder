export default function StatCard({ label, value, hint }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{hint}</p>
    </div>
  );
}
