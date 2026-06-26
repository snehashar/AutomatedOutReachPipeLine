export default function Button({ children, variant = 'primary', className = '', disabled = false, ...props }) {
  const variants = {
    primary: 'bg-forest text-white hover:bg-[#195A4A]',
    secondary: 'border border-line bg-white text-ink hover:bg-slate-50',
    danger: 'bg-coral text-white hover:bg-[#B94E37]'
  };

  return (
    <button
      className={`focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
