import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ExternalLink, Webhook, XCircle } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { SeoHead } from '../../components/SeoHead';
import { ErrorState } from '../../components/StateViews';
import { formatDateTime } from '../../utils/format';

export default function AdminDeploymentsPage() {
  const deploymentsQuery = useQuery({
    queryKey: ['admin', 'deployments', 'all'],
    queryFn: () => adminApi.listAllDeployments(0, 30),
  });

  const webhooksQuery = useQuery({
    queryKey: ['admin', 'webhooks', 'all'],
    queryFn: () => adminApi.listWebhookEvents(0, 20),
  });

  return (
    <div className="space-y-8">
      <SeoHead
        title="Deployments & Webhooks"
        description="Deployment history and webhook logs"
        path="/admin/deployments"
      />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Deployments & Webhooks
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Production and preview deployment records alongside verified incoming webhook deliveries
        </p>
      </div>

      <section className="glass-panel rounded-2xl p-5">
        <h2 className="mb-4 text-base font-semibold text-[var(--text-primary)]">
          Deployment History
        </h2>
        {deploymentsQuery.isError ? (
          <ErrorState
            message={(deploymentsQuery.error as Error).message}
            onRetry={() => deploymentsQuery.refetch()}
          />
        ) : (deploymentsQuery.data?.content ?? []).length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No deployments recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-edge)] text-[var(--text-muted)]">
                  <th className="py-2 pr-4 font-medium">App</th>
                  <th className="py-2 pr-4 font-medium">Provider</th>
                  <th className="py-2 pr-4 font-medium">Env</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Commit</th>
                  <th className="py-2 pr-4 font-medium">Timestamp</th>
                  <th className="py-2 font-medium">URL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-edge)]">
                {deploymentsQuery.data?.content.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">
                      {d.applicationSlug}
                    </td>
                    <td className="py-2.5 pr-4">{d.provider}</td>
                    <td className="py-2.5 pr-4">{d.environment}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          d.status === 'SUCCESS'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : d.status === 'FAILED'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600'
                        }`}
                      >
                        {d.status === 'SUCCESS' ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {d.status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[var(--text-muted)]">
                      {d.commitSha ? d.commitSha.slice(0, 7) : '—'}
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--text-muted)]">
                      {formatDateTime(d.deployedAt)}
                    </td>
                    <td className="py-2.5">
                      {d.deploymentUrl ? (
                        <a
                          href={d.deploymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-700 hover:underline dark:text-cyan-300"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex items-center gap-2">
          <Webhook className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Recent Webhook Deliveries
          </h2>
        </div>

        {(webhooksQuery.data?.content ?? []).length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No incoming webhook events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-edge)] text-[var(--text-muted)]">
                  <th className="py-2 pr-4 font-medium">Source</th>
                  <th className="py-2 pr-4 font-medium">Event</th>
                  <th className="py-2 pr-4 font-medium">Signature</th>
                  <th className="py-2 pr-4 font-medium">Result</th>
                  <th className="py-2 font-medium">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-edge)]">
                {webhooksQuery.data?.content.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 pr-4 font-medium">{ev.source}</td>
                    <td className="py-2.5 pr-4">{ev.eventType}</td>
                    <td className="py-2.5 pr-4">{ev.signatureValid ? 'Valid' : 'Invalid'}</td>
                    <td className="py-2.5 pr-4">{ev.processingStatus}</td>
                    <td className="py-2.5 text-[var(--text-muted)]">
                      {formatDateTime(ev.receivedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
