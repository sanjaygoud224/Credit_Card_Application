import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CreditCard, FilePlus2, FileText, KeyRound } from 'lucide-react';
import { applicationsApi, cardsApi } from '../../api';
import {
  Alert,
  ApplicationStatusBadge,
  Button,
  EmptyState,
  PageHeader,
  Panel,
  Spinner,
} from '../../components/common';
import { CreditCardVisual } from '../../features/cards/CreditCardVisual';
import { useAuth } from '../../hooks/useAuth';
import type { ApplicationSummary, CardSummary } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';

export function CustomerDashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [totalApps, setTotalApps] = useState(0);
  const [cards, setCards] = useState<CardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [appsRes, cardsRes] = await Promise.all([
          applicationsApi.list(0, 5),
          cardsApi.list(),
        ]);
        if (!active) return;
        setApplications(appsRes.content);
        setTotalApps(appsRes.totalElements);
        setCards(cardsRes);
      } catch (err) {
        if (active) setErrorMsg(parseApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Spinner label="Loading your overview..." />;

  const pinPendingCards = cards.filter((c) => c.status === 'PIN_CHANGE_REQUIRED');
  const activeCards = cards.filter((c) => c.status === 'ACTIVE');
  const lockedCards = cards.filter((c) => c.status === 'LOCKED');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.firstName ?? 'Customer'}`}
        description="Track your applications, view issued credit cards, and manage your PIN."
        actions={
          <Link to="/applications/new">
            <Button>
              <FilePlus2 className="h-4 w-4" />
              Apply for a Card
            </Button>
          </Link>
        }
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      {pinPendingCards.length > 0 && (
        <Alert variant="warning" title="Action required: Set your card PIN">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>
              You have {pinPendingCards.length} issued card(s) waiting for first-time PIN
              activation.
            </span>
            <Link to="/pin/change">
              <Button size="sm" variant="secondary">
                <KeyRound className="h-3.5 w-3.5" />
                Change PIN now
              </Button>
            </Link>
          </div>
        </Alert>
      )}

      {lockedCards.length > 0 && (
        <Alert variant="error" title="Card locked">
          {lockedCards.length} of your card(s) is locked after repeated failed PIN attempts.
          Please contact a credit officer to unlock it.
        </Alert>
      )}

      {/* Stat summary row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Applications', value: totalApps, icon: FileText, color: 'text-[#0071e3] bg-blue-50' },
          { label: 'Issued Cards', value: cards.length, icon: CreditCard, color: 'text-purple-700 bg-purple-50' },
          { label: 'Active Cards', value: activeCards.length, icon: CreditCard, color: 'text-emerald-700 bg-emerald-50' },
          { label: 'PIN Pending', value: pinPendingCards.length, icon: KeyRound, color: 'text-amber-700 bg-amber-50' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Panel key={stat.label} className="p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2.5 tabular-nums text-3xl font-semibold tracking-tight text-[#1d1d1f]">
                {stat.value}
              </p>
            </Panel>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Cards preview */}
        <Panel className="p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Your Cards</h2>
            <Link
              to="/cards"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {cards.length === 0 ? (
            <EmptyState
              icon={<CreditCard className="h-6 w-6" />}
              title="No cards issued yet"
              description="Submit an application to receive your instant credit scoring decision."
              action={
                <Link to="/applications/new">
                  <Button size="sm">Apply now</Button>
                </Link>
              }
            />
          ) : (
            <div className="flex flex-wrap gap-4">
              {cards.slice(0, 2).map((card) => (
                <Link
                  key={card.cardId}
                  to={`/cards/${encodeURIComponent(card.cardId)}`}
                  className="block w-full max-w-sm transition hover:-translate-y-0.5"
                >
                  <CreditCardVisual
                    cardType={card.cardType}
                    cardNumber={card.maskedCardNumber}
                    creditLimitUsd={card.creditLimitUsd}
                    status={card.status}
                    cardId={card.cardId}
                  />
                </Link>
              ))}
            </div>
          )}
        </Panel>

        {/* Recent applications */}
        <Panel className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
            <Link
              to="/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {applications.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6" />}
              title="No applications yet"
              description="Start your first credit card application."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {applications.map((app) => (
                <li key={app.applicationId}>
                  <Link
                    to={`/applications/${encodeURIComponent(app.applicationId)}`}
                    className="flex items-center justify-between gap-3 py-3 transition hover:opacity-80"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-semibold text-slate-900">
                        {app.applicationId}
                      </p>
                      <p className="text-xs text-slate-500">{formatDateTime(app.submittedAt)}</p>
                    </div>
                    <ApplicationStatusBadge status={app.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
