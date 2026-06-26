import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorBanner from '../components/ErrorBanner.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { pipelineApi } from '../services/api.js';
import { usePipeline } from '../context/PipelineContext.jsx';

const stageLabels = {
  started: 'Started',
  'company-discovery': 'Company discovery',
  'contact-discovery': 'Contact discovery',
  'email-enrichment': 'Email enrichment',
  'email-generation': 'Email generation',
  'review-ready': 'Review ready',
  'email-sending': 'Email sending',
  completed: 'Completed',
  failed: 'Failed'
};

export default function ProgressPage() {
  const { pipelineId } = useParams();
  const navigate = useNavigate();
  const { status, setStatus, setPipelineId } = usePipeline();
  const [error, setError] = useState('');

  const progress = useMemo(() => status?.progress ?? (status?.currentStage === 'review-ready' ? 100 : 8), [status]);

  useEffect(() => {
    setPipelineId(pipelineId);

    const loadStatus = async () => {
      try {
        const response = await pipelineApi.status(pipelineId);
        const nextStatus = response.data.data;
        setStatus(nextStatus);
        if (nextStatus.status === 'review-ready') {
          navigate(`/review/${pipelineId}`);
        }
        if (nextStatus.status === 'failed') {
          setError(nextStatus.error || nextStatus.message || 'Pipeline failed');
        }
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load pipeline status');
      }
    };

    loadStatus();
    const intervalId = window.setInterval(loadStatus, 1500);

    return () => window.clearInterval(intervalId);
  }, [navigate, pipelineId, setPipelineId, setStatus]);

  const currentStage = status?.currentStage || 'started';

  return (
    <section className="border border-line bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-forest">Live progress</p>
          <h1 className="mt-3 text-3xl font-semibold text-ink">{stageLabels[currentStage] || currentStage}</h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="h-3 w-3 animate-pulse rounded-full bg-forest" />
          Checking pipeline status
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <ProgressBar value={progress} />
        <div className="flex justify-between text-sm text-slate-500">
          <span>{status?.message || 'Preparing pipeline workers'}</span>
          <span>{progress}%</span>
        </div>
      </div>

      <div className="mt-8">
        <ErrorBanner message={error} />
      </div>
    </section>
  );
}
