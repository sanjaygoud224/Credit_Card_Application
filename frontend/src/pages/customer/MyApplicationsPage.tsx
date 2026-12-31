import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, FileText } from 'lucide-react';
import { applicationsApi } from '../../api';
import {
  Alert,
  ApplicationStatusBadge,
  Button,
  EmptyState,
  PageHeader,
  Pagination,
  Panel,
  Spinner,
} from '../../components/common';
import type { ApplicationSummary, PageResponse } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';

export function MyApplicationsPage() {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<ApplicationSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    applicationsApi
      .list(page, 10)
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
  }, [page]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Applications"
        description="Track every credit card application and check live scoring decisions."
        actions={
          <Link to="/applications/new">
            <Button>
              <FilePlus2 className="h-4 w-4" />
              New Application
            </Button>
          </Link>
        }
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      <Panel className="overflow-hidden">
        {loading ? (
          <Spinner label="Loading applications..." />
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title="No applications found"
            description="You haven't submitted any credit card applications yet."
            action={
              <Link to="/applications/new">
                <Button size="sm">Apply for a card</Button>
              </Link>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Application ID</th>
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
                      <td className="px-5 py-4">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {formatDateTime(app.submittedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/applications/${encodeURIComponent(app.applicationId)}`}
                          className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                        >
                          View details →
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
