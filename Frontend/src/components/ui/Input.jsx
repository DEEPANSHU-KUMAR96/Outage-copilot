export default function Input({ id, label, icon, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-zinc-300">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={`w-full rounded-xl border border-white/10 bg-[#0A0B0E] py-2.5 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-[#F5B700] focus:outline-none focus:ring-1 focus:ring-[#F5B700] ${
            icon ? 'pl-9' : 'pl-3.5'
          } ${className}`}
          {...props}
        />
      </div>
    </div>
  );
}
