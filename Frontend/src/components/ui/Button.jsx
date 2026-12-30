const VARIANTS = {
  primary:
    'bg-[#F5B700] text-zinc-950 font-semibold hover:bg-[#e5ab00] focus:ring-[#F5B700] focus:ring-offset-[#111216]',
  secondary:
    'border border-white/10 bg-white/[0.04] text-zinc-200 font-medium hover:bg-white/[0.08] focus:ring-white/30 focus:ring-offset-[#111216]',
};

export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}) {
  const variantClasses = VARIANTS[variant] || VARIANTS.primary;

  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
