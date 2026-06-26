import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import Metric from '../components/Metric.jsx';
import { pipelineApi } from '../services/api.js';
import { usePipeline } from '../context/PipelineContext.jsx';

export default function ReviewPage() {
  const { pipelineId } = useParams();
  const navigate = useNavigate();
  const { setResult } = usePipeline();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const response = await pipelineApi.summary(pipelineId);
        setSummary(response.data.data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load review summary');
      }
    };

    loadSummary();
  }, [pipelineId]);

  const handleSend = async () => {
    try {
      setSending(true);
      setError('');
      const response = await pipelineApi.send(pipelineId);
      setResult(response.data.data);
      navigate(`/results/${pipelineId}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send emails');
    } finally {
      setSending(false);
    }
  };

  const pipeline = summary?.pipeline;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 border border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-forest">Safety review</p>
          <h1 className="mt-3 text-3xl font-semibold text-ink">Approve before sending</h1>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate('/')}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending || !summary?.totals?.verifiedEmailsFound}>
            {sending ? 'Sending...' : 'Send Emails'}
          </Button>
        </div>
      </div>

      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Companies found" value={summary?.totals?.companiesFound ?? '-'} />
        <Metric label="Contacts found" value={summary?.totals?.contactsFound ?? '-'} />
        <Metric label="Verified emails" value={summary?.totals?.verifiedEmailsFound ?? '-'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-line bg-white p-5">
          <h2 className="text-lg font-semibold text-ink">Companies discovered</h2>
          <div className="mt-4 divide-y divide-line">
            {pipeline?.companies?.map((company) => (
              <div key={company._id} className="py-3">
                <p className="font-medium text-ink">{company.companyName}</p>
                <p className="text-sm text-slate-500">{company.domain}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-line bg-white p-5">
          <h2 className="text-lg font-semibold text-ink">Contacts discovered</h2>
          <div className="mt-4 divide-y divide-line">
            {pipeline?.contacts?.map((contact) => (
              <div key={contact._id} className="py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink">{contact.name}</p>
                    <p className="text-sm text-slate-500">{contact.designation || 'Decision maker'}</p>
                    <p className="break-all text-sm text-slate-500">{contact.email || 'Email not verified'}</p>
                  </div>
                  {contact.email ? <span className="shrink-0 font-bold text-forest">Verified</span> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border border-line bg-white p-5">
        <h2 className="text-lg font-semibold text-ink">Generated emails</h2>
        <div className="mt-4 grid gap-4">
          {pipeline?.generatedEmails?.map((email) => (
            <article key={email.to} className="border border-line p-4">
              <p className="font-medium text-ink">{email.subject}</p>
              <p className="mt-1 text-sm text-slate-500">{email.to}</p>
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{email.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
