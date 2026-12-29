export default function Select({ label, id, options, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-zinc-300">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#F5B700] focus:ring-1 focus:ring-[#F5B700] ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#111216] text-white">
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
