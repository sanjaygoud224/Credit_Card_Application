import { useEffect, useState } from 'react';
import { ScrollText } from 'lucide-react';
import { adminApi } from '../../api';
import {
  Alert,
  Badge,
  EmptyState,
  OutcomeBadge,
  PageHeader,
  Pagination,
  Panel,
  Select,
  Spinner,
} from '../../components/common';
import type { AuditAction, AuditLogEntry, PageResponse } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';

export function AdminAuditLogsPage() {
  const [actionFilter, setActionFilter] = useState<AuditAction | ''>('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<AuditLogEntry> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    adminApi
      .listAuditLogs({ action: actionFilter, page, size: 15 })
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
  }, [actionFilter, page]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Log"
        description="History of card PIN updates, failed attempts, and staff card unlocks."
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:w-64">
            <Select
              label="Filter by action"
              name="actionFilter"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value as AuditAction | '');
                setPage(0);
              }}
            >
              <option value="">All actions</option>
              <option value="PIN_CHANGED">PIN Changed</option>
              <option value="PIN_CHANGE_FAILED">PIN Change Failed</option>
              <option value="CARD_UNLOCKED">Card Unlocked</option>
            </Select>
          </div>
          {data && (
            <p className="text-xs font-medium text-slate-500">
              {data.totalElements} event(s) recorded
            </p>
          )}
        </div>

        {loading ? (
          <Spinner label="Loading audit logs..." />
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            icon={<ScrollText className="h-6 w-6" />}
            title="No audit events found"
            description="No events match your current filter."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Audit ID</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Actor User ID</th>
                    <th className="px-5 py-3.5">Target ID</th>
                    <th className="px-5 py-3.5">Outcome</th>
                    <th className="px-5 py-3.5">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.content.map((entry) => (
                    <tr key={entry.auditId} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">
                        {entry.auditId}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          tone={
                            entry.action === 'PIN_CHANGE_FAILED'
                              ? 'rose'
                              : entry.action === 'CARD_UNLOCKED'
                                ? 'blue'
                                : 'emerald'
                          }
                        >
                          {entry.action === 'PIN_CHANGED'
                            ? 'PIN Changed'
                            : entry.action === 'PIN_CHANGE_FAILED'
                              ? 'PIN Change Failed'
                              : 'Card Unlocked'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 font-mono text-slate-700">{entry.actorUserId}</td>
                      <td className="px-5 py-4 font-mono text-slate-700">{entry.targetId}</td>
                      <td className="px-5 py-4">
                        <OutcomeBadge outcome={entry.outcome} />
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {formatDateTime(entry.timestamp)}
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
