import {
  Check,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import RoleGuard from '../components/RoleGuard';
import {
  API_BASE_URL,
  checkApiHealth,
  fetchAdminOverview,
  fetchAdminReports,
  fetchAdminVerifications,
  updateAdminReport,
  updateAdminVerification,
} from '../services/api';
import type {
  AdminOverview,
  AdminReportItem,
  AdminVerificationItem,
} from '../types/auth';

function AdminPanelContent() {
  const [health, setHealth] = useState<'checking' | 'connected' | 'offline'>('checking');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [verifications, setVerifications] = useState<AdminVerificationItem[]>([]);
  const [reports, setReports] = useState<AdminReportItem[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [verFilter, setVerFilter] = useState<'pending' | 'all'>('pending');
  const [repFilter, setRepFilter] = useState<'open' | 'all'>('open');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, ver, rep] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminVerifications(verFilter),
        fetchAdminReports(repFilter),
      ]);
      setOverview(ov);
      setVerifications(ver.results);
      setReports(rep.results);
    } finally {
      setLoading(false);
    }
  }, [verFilter, repFilter]);

  const checkHealth = useCallback(async () => {
    setHealth('checking');
    try {
      const res = await checkApiHealth();
      setHealth(res.status === 'ok' ? 'connected' : 'offline');
    } catch {
      setHealth('offline');
    }
  }, []);

  useEffect(() => {
    void checkHealth();
    void loadData();
  }, [checkHealth, loadData]);

  const handleDecision = async (tutorId: number, status: 'verified' | 'rejected') => {
    await updateAdminVerification(tutorId, {
      verification_status: status,
      verification_note: notes[tutorId] || '',
    });
    await loadData();
  };

  const handleReportAction = async (
    reportId: number,
    status: 'resolved' | 'dismissed',
    suspendUser = false,
  ) => {
    await updateAdminReport(reportId, { status, suspend_user: suspendUser });
    await loadData();
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
            Administration
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink">
            Admin Control Panel
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Review tutor verifications, moderate reports, and monitor platform health.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {health === 'connected' ? (
            <span className="badge-verified">
              <CheckCircle2 className="h-3.5 w-3.5" />
              API Connected
            </span>
          ) : health === 'offline' ? (
            <span className="badge-warning">
              <XCircle className="h-3.5 w-3.5" />
              API Offline
            </span>
          ) : (
            <span className="badge-beige">Checking…</span>
          )}
          <button
            type="button"
            onClick={() => {
              void checkHealth();
              void loadData();
            }}
            className="btn-secondary gap-1.5 py-2 text-xs"
            title={`${API_BASE_URL}/health/`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Users', value: overview?.total_users ?? '—' },
          { label: 'Total Tutors', value: overview?.total_tutors ?? '—' },
          { label: 'Pending Verifications', value: overview?.pending_verifications ?? '—', highlight: true },
          { label: 'Open Reports', value: overview?.open_reports ?? '—', highlight: true },
          { label: 'Total Enquiries', value: overview?.total_enquiries ?? '—' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`card-surface p-5 ${kpi.highlight ? 'border-[#DFC9A6] bg-[#FFFAF4]/90' : ''}`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
              {kpi.label}
            </p>
            <p className="mt-2 font-heading text-3xl font-bold tracking-[-0.03em] text-brand-ink">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Pending Verifications Queue */}
      <section className="card-surface mt-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E1D7]/80 pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-brand-gold" />
            <h2 className="font-heading text-xl font-bold text-brand-ink">Verification Queue</h2>
          </div>
          <div className="flex gap-1.5">
            {(['pending', 'all'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setVerFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  verFilter === f
                    ? 'bg-brand-ink text-white'
                    : 'border border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-brand-muted">Loading queue…</div>
        ) : verifications.length === 0 ? (
          <div className="py-10 text-center text-sm text-brand-muted">
            No {verFilter === 'pending' ? 'pending ' : ''}verifications right now.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {verifications.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-[#E7E1D7]/80 bg-[#FFFAF4]/80 p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-base font-bold text-brand-ink">
                      {item.display_name}
                    </p>
                    <span
                      className={`${
                        item.verification_status === 'verified'
                          ? 'badge-verified'
                          : item.verification_status === 'rejected'
                            ? 'badge-warning'
                            : 'badge-beige'
                      } capitalize`}
                    >
                      {item.verification_status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-brand-muted">
                    {item.email} · {item.locality || 'No locality'}
                  </p>
                  {item.verification_doc_url && (
                    <a
                      href={item.verification_doc_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-brand-gold hover:underline"
                    >
                      View Document
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={notes[item.id] ?? item.verification_note ?? ''}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="Verification note…"
                    className="w-full rounded-lg border border-[#E7E1D7] bg-white px-3 py-2 text-xs focus:border-[#B8860B] focus:outline-none sm:w-48"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleDecision(item.id, 'verified')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#A8E0A8] bg-brand-success px-3 py-2 text-xs font-semibold text-brand-ink hover:brightness-95"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDecision(item.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2B5B3] bg-brand-warning px-3 py-2 text-xs font-semibold text-brand-ink hover:brightness-95"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Open Reports Moderation Table */}
      <section className="card-surface mt-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E1D7]/80 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-brand-gold" />
            <h2 className="font-heading text-xl font-bold text-brand-ink">Reports & Moderation</h2>
          </div>
          <div className="flex gap-1.5">
            {(['open', 'all'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setRepFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  repFilter === f
                    ? 'bg-brand-ink text-white'
                    : 'border border-[#E7E1D7] bg-[#FFFAF4] text-brand-muted hover:text-brand-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-brand-muted">Loading reports…</div>
        ) : reports.length === 0 ? (
          <div className="py-10 text-center text-sm text-brand-muted">
            No {repFilter === 'open' ? 'open ' : ''}reports right now.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7E1D7]/80 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                  <th className="pb-3 pr-4">Target</th>
                  <th className="pb-3 pr-4">Reason</th>
                  <th className="pb-3 pr-4">Reporter</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E1D7]/60">
                {reports.map((rep) => (
                  <tr key={rep.id} className="align-top">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-brand-ink">
                        {rep.reported_user_name || `Review #${rep.reported_review_id}`}
                      </p>
                      {rep.reported_user_status === 'suspended' && (
                        <span className="badge-warning mt-1 py-0.5 text-[10px]">Suspended</span>
                      )}
                    </td>
                    <td className="max-w-xs py-4 pr-4 text-xs text-brand-muted">{rep.reason}</td>
                    <td className="py-4 pr-4 text-xs text-brand-muted">{rep.reporter_name}</td>
                    <td className="py-4 pr-4">
                      <span
                        className={`${
                          rep.status === 'resolved'
                            ? 'badge-verified'
                            : rep.status === 'dismissed'
                              ? 'badge-beige'
                              : 'badge-warning'
                        } capitalize`}
                      >
                        {rep.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleReportAction(rep.id, 'resolved', false)}
                          className="rounded-lg border border-[#E7E1D7] bg-white px-2.5 py-1.5 text-xs font-medium text-brand-ink hover:bg-[#F8F6F1]"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleReportAction(rep.id, 'dismissed', false)}
                          className="rounded-lg border border-[#E7E1D7] bg-white px-2.5 py-1.5 text-xs font-medium text-brand-muted hover:text-brand-ink"
                        >
                          Dismiss
                        </button>
                        {rep.reported_user_id && rep.reported_user_status !== 'suspended' && (
                          <button
                            type="button"
                            onClick={() => void handleReportAction(rep.id, 'resolved', true)}
                            className="rounded-lg border border-[#E2B5B3] bg-brand-warning px-2.5 py-1.5 text-xs font-semibold text-brand-ink hover:brightness-95"
                          >
                            Suspend User
                          </button>
                        )}
                      </div>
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

export default function AdminPanelPage() {
  return (
    <RoleGuard allowedRole="admin" title="Admin Control Panel">
      <AdminPanelContent />
    </RoleGuard>
  );
}
