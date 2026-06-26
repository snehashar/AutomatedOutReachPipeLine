import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ErrorBanner from '../components/ErrorBanner.jsx';
import Metric from '../components/Metric.jsx';
import { pipelineApi } from '../services/api.js';
import { usePipeline } from '../context/PipelineContext.jsx';

export default function ResultsPage() {
  const { pipelineId } = useParams();
  const { result } = usePipeline();
  const [data, setData] = useState(result);
  const [error, setError] = useState('');

  useEffect(() => {
    if (data) {
      return;
    }

    const loadSummary = async () => {
      try {
        const response = await pipelineApi.summary(pipelineId);
        const logs = response.data.data.pipeline.emailLogs || [];
        setData({
          total: logs.length,
          successCount: logs.filter((log) => log.status === 'success').length,
          failureCount: logs.filter((log) => log.status === 'failed').length,
          skippedCount: logs.filter((log) => log.status === 'skipped').length,
          logs
        });
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load email results');
      }
    };

    loadSummary();
  }, [data, pipelineId]);

  return (
    <section className="space-y-6">
      <div className="border border-line bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-forest">Results</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">Email sending summary</h1>
      </div>

      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-4">
        <Metric label="Total processed" value={data?.total ?? '-'} />
        <Metric label="Success" value={data?.successCount ?? '-'} />
        <Metric label="Failures" value={data?.failureCount ?? '-'} />
        <Metric label="Skipped" value={data?.skippedCount ?? '-'} />
      </div>

      <div className="overflow-hidden border border-line bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Sent at</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data?.logs?.map((log) => (
                <tr key={log._id || `${log.email}-${log.status}`}>
                  <td className="px-4 py-3">{log.email}</td>
                  <td className="px-4 py-3 capitalize">{log.status}</td>
                  <td className="px-4 py-3">{log.sentAt ? new Date(log.sentAt).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
