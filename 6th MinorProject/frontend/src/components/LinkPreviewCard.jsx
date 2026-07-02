export default function LinkPreviewCard({ title, subtitle, image, meta, actions }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {image ? (
          <img
            src={image}
            alt={title}
            className="h-20 w-20 rounded-2xl object-cover ring-1 ring-slate-200/60 dark:ring-slate-700/60"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
          {meta ? <div className="mt-3">{meta}</div> : null}
        </div>
        {actions ? <div className="flex-shrink-0">{actions}</div> : null}
      </div>
    </div>
  );
}
