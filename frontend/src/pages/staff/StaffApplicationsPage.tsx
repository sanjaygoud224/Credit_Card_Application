import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShieldCheck } from 'lucide-react';
import { staffApi } from '../../api';
import {
  Alert,
  ApplicationStatusBadge,
  Button,
  EmptyState,
  PageHeader,
  Pagination,
  Panel,
  Select,
  Spinner,
} from '../../components/common';
import type { ApplicationStatus, PageResponse, StaffApplicationSummary } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';

export function StaffApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | ''>('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<StaffApplicationSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    staffApi
      .listApplications({ status: statusFilter, page, size: 10 })
      .then((res) => {
        if (active) setData(res);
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
  }, [statusFilter, page]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credit Card Applications"
        description="Review submitted applications, credit scores, and supporting status across all customers."
        actions={
          <Link to="/staff/cards/unlock">
            <Button variant="secondary">
              <ShieldCheck className="h-4 w-4" />
              Unlock a Card
            </Button>
          </Link>
        }
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:w-64">
            <Select
              label="Filter by status"
              name="statusFilter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as ApplicationStatus | '');
                setPage(0);
              }}
            >
              <option value="">All statuses</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="SCORING">Scoring</option>
              <option value="APPROVED">Approved</option>
              <option value="DOCUMENTS_REQUIRED">Documents Required</option>
              <option value="REJECTED">Rejected</option>
            </Select>
          </div>
          {data && (
            <p className="text-xs font-medium text-slate-500">
              Showing {data.content.length} of {data.totalElements} application(s)
            </p>
          )}
        </div>

        {loading ? (
          <Spinner label="Loading applications..." />
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title="No matching applications"
            description="Try clearing the status filter to view all applications."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Application ID</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Credit Score</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Submitted</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.content.map((app) => (
                    <tr key={app.applicationId} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-mono font-semibold text-slate-900">
                        {app.applicationId}
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800">{app.customerName}</td>
                      <td className="px-5 py-4 font-mono text-slate-700">
                        {app.creditScore ?? '—'}
                      </td>
                      <td className="px-5 py-4">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {formatDateTime(app.submittedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/staff/applications/${encodeURIComponent(app.applicationId)}`}
                          className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                        >
                          Review →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              onPageChange={setPage}
            />
          </>
        )}
      </Panel>
    </div>
  );
}
