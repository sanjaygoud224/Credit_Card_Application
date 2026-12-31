import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { cardsApi } from '../../api';
import {
  Alert,
  Button,
  CardStatusBadge,
  PageHeader,
  Panel,
  Spinner,
} from '../../components/common';
import { CreditCardVisual } from '../../features/cards/CreditCardVisual';
import { useCurrency } from '../../app/CurrencyContext';
import type { CardDetail } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { formatDateTime } from '../../utils/format';

export function CardDetailPage() {
  const { cardId = '' } = useParams();
  const { formatMoney } = useCurrency();
  const [card, setCard] = useState<CardDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    cardsApi
      .getById(cardId)
      .then((res) => {
        if (active) setCard(res);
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
  }, [cardId]);

  if (loading) return <Spinner label="Loading card details..." />;

  return (
    <div className="space-y-6">
      <Link
        to="/cards"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to my cards
      </Link>

      <PageHeader
        title={card ? `${card.cardType} Card` : 'Card Details'}
        description={card ? card.cardId : undefined}
        actions={card ? <CardStatusBadge status={card.status} /> : undefined}
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      {card && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Panel className="flex flex-col items-center justify-center p-8">
            <CreditCardVisual
              cardType={card.cardType}
              cardNumber={card.maskedCardNumber}
              creditLimitUsd={card.creditLimitUsd}
              status={card.status}
              cardId={card.cardId}
            />
          </Panel>

          <Panel className="space-y-5 p-6">
            <h2 className="text-base font-semibold text-slate-900">Card Information</h2>

            {card.status === 'PIN_CHANGE_REQUIRED' && (
              <Alert variant="warning" title="First-time PIN change required">
                Activate this card by replacing the temporary PIN issued with your card.
              </Alert>
            )}
            {card.status === 'LOCKED' && (
              <Alert variant="error" title="Card is locked">
                This card was locked after 3 failed PIN attempts. Please contact a credit officer to
                unlock it.
              </Alert>
            )}

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">Card ID</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900">{card.cardId}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Application ID</dt>
                <dd className="mt-1">
                  <Link
                    to={`/applications/${encodeURIComponent(card.applicationId)}`}
                    className="font-mono font-semibold text-blue-700 hover:underline"
                  >
                    {card.applicationId}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Card Number</dt>
                <dd className="mt-1 font-mono text-slate-900">{card.maskedCardNumber}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Credit Limit</dt>
                <dd className="mt-1 tabular-nums font-semibold text-slate-900">
                  {formatMoney(card.creditLimitUsd)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-medium text-slate-500">Issued At</dt>
                <dd className="mt-1 text-slate-700">{formatDateTime(card.issuedAt)}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              {card.status === 'PIN_CHANGE_REQUIRED' && (
                <Link to="/pin/change">
                  <Button>
                    <KeyRound className="h-4 w-4" />
                    Change First-Time PIN
                  </Button>
                </Link>
              )}
              <Link to={`/applications/${encodeURIComponent(card.applicationId)}`}>
                <Button variant="secondary">View Application</Button>
              </Link>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
