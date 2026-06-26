import { Link } from 'react-router-dom';

export default function Shell({ children }) {
  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3 font-semibold text-ink">
            <span className="grid h-9 w-9 place-items-center rounded bg-forest text-white">
              AOP
            </span>
            <span>Automated Outreach Pipeline</span>
          </Link>
          <span className="hidden text-sm text-slate-500 sm:inline">Review-first outbound automation</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
