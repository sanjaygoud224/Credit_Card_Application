import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Unlock } from 'lucide-react';
import { staffApi } from '../../api';
import {
  Alert,
  ApplicationStatusBadge,
  Button,
  Input,
  Modal,
  PageHeader,
  Panel,
  Spinner,
} from '../../components/common';
import { useCurrency } from '../../app/CurrencyContext';
import { useToast } from '../../app/ToastContext';
import type { StaffApplicationDetail } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatDate, formatDateTime } from '../../utils/format';

export function StaffApplicationDetailPage() {
  const { applicationId = '' } = useParams();
  const { formatMoney } = useCurrency();
  const toast = useToast();

  const [detail, setDetail] = useState<StaffApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [unlockOpen, setUnlockOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    staffApi
      .getApplication(applicationId)
      .then((res) => {
        if (active) setDetail(res);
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
  }, [applicationId]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail?.cardId) return;
    if (!reason.trim()) {
      setUnlockError('Please provide a reason for unlocking this card.');
      return;
    }
    setUnlocking(true);
    setUnlockError(null);
    try {
      const res = await staffApi.unlockCard(detail.cardId, { reason: reason.trim() });
      toast.success(`Card ${res.cardId} unlocked (status: ${res.status}).`);
      setUnlockOpen(false);
      setReason('');
    } catch (err) {
      setUnlockError(parseApiError(err).message);
    } finally {
      setUnlocking(false);
    }
  };

  if (loading) return <Spinner label="Loading application details..." />;

  return (
    <div className="space-y-6">
      <Link
        to="/staff/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to applications
      </Link>

      <PageHeader
        title={`Application ${applicationId}`}
        description={detail ? `${detail.customerName} (${detail.customerId})` : undefined}
        actions={detail ? <ApplicationStatusBadge status={detail.status} /> : undefined}
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      {detail && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Panel className="space-y-4 p-6">
            <h2 className="border-b border-slate-100 pb-2 text-base font-semibold text-slate-900">
              Applicant Profile
            </h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">Customer Name</dt>
                <dd className="mt-1 font-semibold text-slate-900">{detail.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Customer ID</dt>
                <dd className="mt-1 font-mono text-slate-900">{detail.customerId}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-medium text-slate-500">Email</dt>
                <dd className="mt-1 text-slate-900">{detail.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Date of Birth</dt>
                <dd className="mt-1 text-slate-900">{formatDate(detail.dateOfBirth)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Identity Document</dt>
                <dd className="mt-1 text-slate-900">
                  {detail.identity.type.replace('_', ' ')} ·{' '}
                  <span className="font-mono">{detail.identity.maskedNumber}</span>
                </dd>
              </div>
            </dl>
          </Panel>

          <Panel className="space-y-4 p-6">
            <h2 className="border-b border-slate-100 pb-2 text-base font-semibold text-slate-900">
              Employment & Decision
            </h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">Employment Type</dt>
                <dd className="mt-1 text-slate-900">
                  {detail.employment.type.replace('_', ' ')}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Employer</dt>
                <dd className="mt-1 text-slate-900">{detail.employment.employerName || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Annual Salary</dt>
                <dd className="mt-1 tabular-nums font-semibold text-slate-900">
                  {formatMoney(detail.employment.annualSalaryUsd)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Existing Cards</dt>
                <dd className="mt-1 text-slate-900">{detail.employment.existingCardCount}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Credit Score</dt>
                <dd className="mt-1 text-lg font-bold text-slate-900">
                  {detail.creditScore ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Issued Card ID</dt>
                <dd className="mt-1 font-mono text-slate-900">{detail.cardId ?? '—'}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-medium text-slate-500">Submitted At</dt>
                <dd className="mt-1 text-slate-700">{formatDateTime(detail.submittedAt)}</dd>
              </div>
            </dl>

            {detail.cardId && (
              <div className="border-t border-slate-100 pt-4">
                <Button variant="secondary" onClick={() => setUnlockOpen(true)}>
                  <Unlock className="h-4 w-4" />
                  Unlock Card ({detail.cardId})
                </Button>
              </div>
            )}
          </Panel>
        </div>
      )}

      <Modal
        open={unlockOpen}
        onClose={() => {
          setUnlockOpen(false);
          setUnlockError(null);
        }}
        title={`Unlock Card ${detail?.cardId ?? ''}`}
        description="Resets the failed PIN attempts and records this action in the activity log."
      >
        <form onSubmit={handleUnlock} className="space-y-4">
          {unlockError && <Alert variant="error">{unlockError}</Alert>}
          <Input
            label="Reason for unlocking"
            name="reason"
            placeholder="Customer identity confirmed"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setUnlockOpen(false);
                setUnlockError(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={unlocking}>
              <Unlock className="h-4 w-4" />
              Confirm Unlock
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
