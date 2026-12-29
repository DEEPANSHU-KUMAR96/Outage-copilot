export default function StatCard({ label, value, hint, hintColor = 'text-zinc-400', icon }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111216]/90 p-4 shadow-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-zinc-400">{label}</p>
        {icon && <span className="text-zinc-500">{icon}</span>}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight text-white">{value}</p>
        {hint && <p className={`truncate text-xs font-medium ${hintColor}`}>{hint}</p>}
      </div>
    </div>
  );
}
