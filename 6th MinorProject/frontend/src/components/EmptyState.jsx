import { Folder, FileText } from "lucide-react";

export default function EmptyState({ title, description }) {
  return (
    <div className="bg-white border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-3xl p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6 justify-center sm:justify-start text-center sm:text-left">
      <div className="relative flex items-center justify-center w-24 h-20 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shrink-0">
        <Folder className="w-12 h-12 text-slate-300 dark:text-slate-700" />
        <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-500/20">
          <FileText size={16} />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}
