export const MetricCard = ({ title, value, hint, icon: Icon }) => (
  <article className="app-panel-strong overflow-hidden rounded-[1.5rem] p-5 transition hover:-translate-y-0.5">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">{title}</p>
        <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{value}</h3>
      </div>
      {Icon && (
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[rgba(15,118,110,0.1)] text-teal-700 dark:bg-white/10 dark:text-cyan-100">
          <Icon size={20} />
        </div>
      )}
    </div>
    <div className="mt-4 h-1.5 w-24 rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-sky-400" />
    <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">{hint}</p>
  </article>
);
