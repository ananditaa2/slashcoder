export default function ProgressBar({ value }) {
  return (
    <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
