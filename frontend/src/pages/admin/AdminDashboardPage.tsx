import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  ScrollText,
  Users,
  XCircle,
} from 'lucide-react';
import { adminApi } from '../../api';
import { Alert, Button, PageHeader, Panel, Spinner } from '../../components/common';
import type { DashboardSummary } from '../../types/api';
import { parseApiError } from '../../utils/errors';

export function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .getDashboard()
      .then((res) => {
        if (active) setSummary(res);
      })
      .catch((err) => {
        if (active) setErrorMsg(parseApiError(err).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Spinner label="Loading dashboard metrics..." />;

  const total = summary?.totalApplications || 0;
  const pct = (val: number) => (total > 0 ? Math.round((val / total) * 100) : 0);

  const metrics = summary
    ? [
        {
          label: 'Total Applications',
          value: summary.totalApplications,
          icon: FileText,
          color: 'text-blue-700 bg-blue-50',
          bar: 'bg-blue-600',
        },
        {
          label: 'Approved',
          value: summary.approved,
          icon: CheckCircle2,
          color: 'text-emerald-700 bg-emerald-50',
          bar: 'bg-emerald-500',
        },
        {
          label: 'Documents Required',
          value: summary.documentsRequired,
          icon: AlertTriangle,
          color: 'text-amber-700 bg-amber-50',
          bar: 'bg-amber-500',
        },
        {
          label: 'In Progress',
          value: summary.inProgress,
          icon: Clock,
          color: 'text-indigo-700 bg-indigo-50',
          bar: 'bg-indigo-500',
        },
        {
          label: 'Rejected',
          value: summary.rejected,
          icon: XCircle,
          color: 'text-rose-700 bg-rose-50',
          bar: 'bg-rose-500',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="Portfolio overview of credit card applications and operational status."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/users">
              <Button variant="secondary">
                <Users className="h-4 w-4" />
                Manage Users
              </Button>
            </Link>
            <Link to="/admin/audit-logs">
              <Button>
                <ScrollText className="h-4 w-4" />
                Audit Logs
              </Button>
            </Link>
          </div>
        }
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      {summary && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <Panel key={m.label} className="p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">{m.label}</span>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${m.color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2.5 tabular-nums text-3xl font-semibold tracking-tight text-[#1d1d1f]">
                    {m.value}
                  </p>
                </Panel>
              );
            })}
          </div>

          <Panel className="space-y-5 p-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Application Breakdown</h2>
              <p className="text-xs text-slate-500">
                Share of total applications by current decision status
              </p>
            </div>

            <div className="space-y-4">
              {metrics.slice(1).map((m) => {
                const percent = pct(m.value);
                return (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{m.label}</span>
                      <span className="font-mono text-xs text-slate-600">
                        {m.value} ({percent}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${m.bar}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
