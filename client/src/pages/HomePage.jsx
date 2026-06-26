import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { pipelineApi } from '../services/api.js';
import { usePipeline } from '../context/PipelineContext.jsx';

const domainPattern = /^(?!:\/\/)([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}$/;

export default function HomePage() {
  const [domain, setDomain] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setPipelineId, setStatus, setResult } = usePipeline();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanDomain = domain.trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');

    if (!domainPattern.test(cleanDomain)) {
      setError('Enter a valid company domain such as google.com');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setStatus(null);
      setResult(null);
      const response = await pipelineApi.start(cleanDomain);
      const id = response.data.data.pipelineId;
      setPipelineId(id);
      navigate(`/progress/${id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not start the pipeline');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <div className="border border-line bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-forest">Internship assignment</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight text-ink sm:text-5xl">Automated Outreach Pipeline</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Enter one company domain to discover similar companies, find decision makers, enrich verified emails,
          generate personalized messages, and review everything before sending.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-ink" htmlFor="domain">
            Company domain
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">@</span>
              <input
                id="domain"
                className="focus-ring h-12 w-full border border-line bg-white px-10 text-ink placeholder:text-slate-400"
                placeholder="google.com"
                value={domain}
                onChange={(event) => setDomain(event.target.value)}
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? 'Starting...' : 'Start Pipeline'}
              <span aria-hidden="true">-&gt;</span>
            </Button>
          </div>
        </form>

        <div className="mt-6">
          <ErrorBanner message={error} />
        </div>
      </div>

      <div className="grid gap-3">
        {['Apollo company discovery', 'Prospeo decision makers', 'EazyReach verified emails', 'Personalized email generation', 'Safety review', 'Brevo sending logs'].map((item, index) => (
          <div key={item} className="flex items-center gap-4 border border-line bg-white p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded bg-gold text-sm font-bold text-white">{index + 1}</span>
            <span className="font-medium text-ink">{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
