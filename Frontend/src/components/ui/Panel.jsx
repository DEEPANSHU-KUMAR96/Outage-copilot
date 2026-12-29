export default function Panel({ title, subtitle, icon, headerRight, footer, children }) {
  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-[#111216]/90 p-5 shadow-lg">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>}
          </div>
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      <div className="flex-1">{children}</div>

      {footer && (
        <div className="mt-4 border-t border-white/[0.06] pt-3 text-xs text-zinc-500">
          {footer}
        </div>
      )}
    </section>
  );
}
