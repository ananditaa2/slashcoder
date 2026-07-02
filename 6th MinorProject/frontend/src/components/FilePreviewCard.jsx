import { motion } from "framer-motion";
import { CalendarDays, Eye, FileText, Trash2 } from "lucide-react";
import { formatDate, formatFileSize } from "../utils/file";

export default function FilePreviewCard({ file, onDelete, onPreview }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass overflow-hidden rounded-2xl"
    >
      <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50 dark:from-slate-900 dark:to-slate-950">
        <div className="rounded-3xl bg-white/80 p-5 text-center shadow-lg dark:bg-slate-900/70">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:text-indigo-300">
            <FileText size={28} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">PDF Document</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Click preview to open viewer</p>
        </div>
      </div>
      <div className="p-4">
        <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">{file.name}</h3>
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <CalendarDays size={14} />
          <span>{formatDate(file.uploadedAt)}</span>
          <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
          <span>{formatFileSize(file.size)}</span>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => onPreview(file)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-white dark:border-slate-700/70 dark:bg-slate-900/40 dark:text-slate-200"
          >
            <Eye size={16} />
            Preview
          </button>
          <button
            type="button"
            onClick={() => onDelete(file.id)}
            className="flex items-center justify-center rounded-xl border border-rose-200/70 bg-rose-500/10 px-3 py-2 text-rose-600 transition hover:bg-rose-500/15 dark:border-rose-500/20 dark:text-rose-300"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
