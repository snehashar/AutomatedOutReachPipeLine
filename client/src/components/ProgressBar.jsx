export default function ProgressBar({ value }) {
  const progress = Math.min(Math.max(Number(value) || 0, 0), 100);

  return (
    <div className="h-3 w-full overflow-hidden rounded bg-slate-200">
      <div className="h-full bg-forest transition-all duration-500" style={{ width: `${progress}%` }} />
    </div>
  );
}
