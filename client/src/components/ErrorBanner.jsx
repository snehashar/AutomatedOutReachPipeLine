export default function ErrorBanner({ message }) {
  if (!message) {
    return null;
  }

  return (
    <div className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <span className="mt-0.5 shrink-0 font-bold">!</span>
      <span>{message}</span>
    </div>
  );
}
