export default function Select({ label, id, options, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-zinc-300">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={`w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0A0B0E] py-2.5 pl-3.5 pr-9 text-sm text-white outline-none transition focus:border-[#F5B700] focus:ring-1 focus:ring-[#F5B700] ${className}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option} value={option} className="bg-[#111216] text-white">
              {option}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}
