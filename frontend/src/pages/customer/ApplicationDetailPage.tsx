import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Eye, KeyRound, Loader2, ShieldAlert } from 'lucide-react';
import { applicationsApi, cardsApi } from '../../api';
import {
  Alert,
  ApplicationStatusBadge,
  Button,
  Modal,
  PageHeader,
  Panel,
  Spinner,
} from '../../components/common';
import { CreditCardVisual } from '../../features/cards/CreditCardVisual';
import { useCurrency } from '../../app/CurrencyContext';
import { useToast } from '../../app/ToastContext';
import type { ApplicationDetail, CardCredentialsResponse } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatCardNumberGroups, formatDateTime } from '../../utils/format';

export function ApplicationDetailPage() {
  const { applicationId = '' } = useParams();
  const { formatMoney } = useCurrency();
  const toast = useToast();

  const [detail, setDetail] = useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // One-time credential reveal state (never persisted to storage)
  const [revealOpen, setRevealOpen] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [revealError, setRevealError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<CardCredentialsResponse | null>(null);

  const loadDetail = useCallback(async () => {
    if (!applicationId) return;
    try {
      const data = await applicationsApi.getById(applicationId);
      setDetail(data);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  // Poll every 1.2s while status is SUBMITTED or SCORING
  useEffect(() => {
    if (!detail) return;
    if (detail.status !== 'SUBMITTED' && detail.status !== 'SCORING') return;

    const timer = window.setInterval(() => {
      loadDetail();
    }, 1200);
    return () => window.clearInterval(timer);
  }, [detail, loadDetail]);

  // Always clear sensitive revealed credentials on unmount
  useEffect(() => {
    return () => {
      setCredentials(null);
    };
  }, []);

  const handleRevealCredentials = async () => {
    if (!detail) return;
    setRevealing(true);
    setRevealError(null);
    try {
      const creds = await cardsApi.revealCredentialsOnce(detail.applicationId);
      setCredentials(creds);
      toast.info('Credentials revealed. Save them securely before closing.');
    } catch (err) {
      setRevealError(parseApiError(err).message);
    } finally {
      setRevealing(false);
    }
  };

  const handleCloseReveal = () => {
    setRevealOpen(false);
    setCredentials(null);
    setRevealError(null);
  };

  const copyValue = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied to clipboard.`);
    } catch {
      toast.error('Could not copy to clipboard.');
    }
  };

  if (loading) return <Spinner label="Loading application status..." />;

  const isPending = detail?.status === 'SUBMITTED' || detail?.status === 'SCORING';

  return (
    <div className="space-y-6">
      <Link
        to="/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to my applications
      </Link>

      <PageHeader
        title={`Application ${applicationId}`}
        description={detail ? `Submitted ${formatDateTime(detail.submittedAt)}` : undefined}
        actions={detail ? <ApplicationStatusBadge status={detail.status} /> : undefined}
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      {detail && (
        <>
          {isPending && (
            <Alert variant="info" title="Automated credit scoring in progress">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  Current status: <strong>{detail.status}</strong>. This page refreshes
                  automatically until a decision is ready.
                </span>
              </div>
            </Alert>
          )}

          {detail.status === 'DOCUMENTS_REQUIRED' && (
            <Alert variant="warning" title="Additional documents required">
              {detail.message ||
                'Your credit score is below the instant approval threshold (150). A credit officer will review supporting documents.'}
            </Alert>
          )}

          {detail.status === 'APPROVED' && (
            <Alert variant="success" title="Congratulations — your card is approved!">
              {detail.message || 'Your card has been issued. Reveal your credentials once to set your PIN.'}
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel className="space-y-5 p-6">
              <h2 className="text-base font-semibold text-slate-900">Decision Summary</h2>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Application ID</dt>
                  <dd className="mt-1 font-mono font-semibold text-slate-900">
                    {detail.applicationId}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Credit Score</dt>
                  <dd className="mt-1 text-lg font-bold text-slate-900">
                    {detail.creditScore != null ? detail.creditScore : 'Pending...'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Card Tier</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {detail.cardType ?? '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Credit Limit</dt>
                  <dd className="mt-1 tabular-nums font-semibold text-slate-900">
                    {formatMoney(detail.creditLimitUsd)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Card ID</dt>
                  <dd className="mt-1 font-mono text-slate-900">{detail.cardId ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Submitted At</dt>
                  <dd className="mt-1 text-slate-700">{formatDateTime(detail.submittedAt)}</dd>
                </div>
              </dl>

              {detail.status === 'APPROVED' && detail.cardId && (
                <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                  <Button onClick={() => setRevealOpen(true)}>
                    <Eye className="h-4 w-4" />
                    Reveal Credentials (Once)
                  </Button>
                  <Link to="/pin/change">
                    <Button variant="secondary">
                      <KeyRound className="h-4 w-4" />
                      Set First-Time PIN
                    </Button>
                  </Link>
                  <Link to={`/cards/${encodeURIComponent(detail.cardId)}`}>
                    <Button variant="ghost">View Card</Button>
                  </Link>
                </div>
              )}
            </Panel>

            {detail.status === 'APPROVED' && detail.cardType && detail.creditLimitUsd != null && (
              <Panel className="flex flex-col items-center justify-center p-6">
                <p className="mb-4 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Issued Card Preview
                </p>
                <CreditCardVisual
                  cardType={detail.cardType}
                  cardNumber="**** **** **** ••••"
                  creditLimitUsd={detail.creditLimitUsd}
                  cardId={detail.cardId ?? undefined}
                />
                <p className="mt-4 text-center text-xs text-slate-500">
                  For security, the full card number and first-time PIN are revealed only once.
                </p>
              </Panel>
            )}
          </div>
        </>
      )}

      {/* One-time credential reveal modal */}
      <Modal
        open={revealOpen}
        onClose={handleCloseReveal}
        title="One-Time Card Reveal"
        description="For your security, your full card number and temporary PIN can only be viewed once."
      >
        {!credentials ? (
          <div className="space-y-4">
            {revealError ? (
              <Alert variant="error">{revealError}</Alert>
            ) : (
              <Alert variant="warning" title="Ready to view your credentials?">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    After you click <strong>Reveal now</strong>, you will not be able to retrieve
                    the full card number or first-time PIN again from this application.
                  </span>
                </div>
              </Alert>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={handleCloseReveal}>
                Cancel
              </Button>
              {!revealError && (
                <Button loading={revealing} onClick={handleRevealCredentials}>
                  <Eye className="h-4 w-4" />
                  Reveal now
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Alert variant="info">
              Please note these details now and set your personal PIN right away. They will be
              hidden once you close this window.
            </Alert>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500">Card Number</p>
                  <p className="font-mono text-base font-bold tracking-wider text-slate-900">
                    {formatCardNumberGroups(credentials.cardNumber)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => copyValue('Card number', credentials.cardNumber)}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
                <div>
                  <p className="text-xs text-slate-500">First-Time PIN</p>
                  <p className="font-mono text-lg font-bold tracking-widest text-slate-900">
                    {credentials.firstTimePin}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => copyValue('First-time PIN', credentials.firstTimePin)}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs">
                <div>
                  <span className="text-slate-500">Card Tier:</span>{' '}
                  <strong className="text-slate-900">{credentials.cardType}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Limit:</span>{' '}
                  <strong className="tabular-nums text-slate-900">
                    {formatMoney(credentials.creditLimitUsd)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Link
                to="/pin/change"
                state={{
                  cardNumber: credentials.cardNumber,
                  firstTimePin: credentials.firstTimePin,
                }}
              >
                <Button>
                  <KeyRound className="h-4 w-4" />
                  Go to Change PIN
                </Button>
              </Link>
              <Button variant="secondary" onClick={handleCloseReveal}>
                Done
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
