export default function Textarea({ label, id, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-zinc-300">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`w-full rounded-xl border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#F5B700] focus:ring-1 focus:ring-[#F5B700] ${className}`}
        {...props}
      />
    </div>
  );
}
