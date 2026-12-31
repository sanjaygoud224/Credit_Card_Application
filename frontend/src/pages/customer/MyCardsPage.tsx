import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, FilePlus2 } from 'lucide-react';
import { cardsApi } from '../../api';
import { Alert, Button, EmptyState, PageHeader, Panel, Spinner } from '../../components/common';
import { CreditCardVisual } from '../../features/cards/CreditCardVisual';
import type { CardSummary } from '../../types/api';
import { parseApiError } from '../../utils/errors';

export function MyCardsPage() {
  const [cards, setCards] = useState<CardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    cardsApi
      .list()
      .then((res) => {
        if (active) setCards(res);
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Cards"
        description="Manage your issued HDFC credit cards and activation status."
        actions={
          <Link to="/applications/new">
            <Button variant="secondary">
              <FilePlus2 className="h-4 w-4" />
              Apply for another card
            </Button>
          </Link>
        }
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      {loading ? (
        <Spinner label="Loading your cards..." />
      ) : cards.length === 0 ? (
        <Panel>
          <EmptyState
            icon={<CreditCard className="h-6 w-6" />}
            title="No cards issued yet"
            description="Once your application scores 150 or higher, your card will appear here."
            action={
              <Link to="/applications/new">
                <Button size="sm">Apply now</Button>
              </Link>
            }
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.cardId}
              to={`/cards/${encodeURIComponent(card.cardId)}`}
              className="group block"
            >
              <Panel className="flex flex-col items-center p-6 transition group-hover:border-blue-300 group-hover:shadow-md">
                <CreditCardVisual
                  cardType={card.cardType}
                  cardNumber={card.maskedCardNumber}
                  creditLimitUsd={card.creditLimitUsd}
                  status={card.status}
                  cardId={card.cardId}
                />
                <div className="mt-4 flex w-full max-w-sm items-center justify-between text-sm">
                  <span className="font-mono text-xs text-slate-500">{card.cardId}</span>
                  <span className="font-semibold text-blue-700 group-hover:underline">
                    View details →
                  </span>
                </div>
              </Panel>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
