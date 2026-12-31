import { Wifi } from 'lucide-react';
import { useCurrency } from '../../app/CurrencyContext';
import type { CardStatus, CardType } from '../../types/api';
import { formatCardNumberGroups } from '../../utils/format';
import { CardStatusBadge } from '../../components/common';

const TIER_STYLES: Record<CardType, { bg: string; accent: string; label: string }> = {
  PLATINUM: {
    bg: 'bg-gradient-to-br from-[#16151c] via-[#2b1a14] to-[#6b2d12]',
    accent: 'text-orange-200',
    label: 'PLATINUM',
  },
  GOLD: {
    bg: 'bg-gradient-to-br from-[#19142b] via-[#3c1f70] to-[#7e4bd4]',
    accent: 'text-purple-200',
    label: 'GOLD',
  },
  VISA: {
    bg: 'bg-gradient-to-br from-[#071929] via-[#0c4a6e] to-[#0891b2]',
    accent: 'text-cyan-200',
    label: 'VISA',
  },
};

export function CreditCardVisual({
  cardType,
  cardNumber,
  creditLimitUsd,
  status,
  cardId,
  isRevealed = false,
}: {
  cardType: CardType;
  cardNumber: string;
  creditLimitUsd: number;
  status?: CardStatus;
  cardId?: string;
  isRevealed?: boolean;
}) {
  const { formatMoney } = useCurrency();
  const tier = TIER_STYLES[cardType];
  const displayNumber = isRevealed ? formatCardNumberGroups(cardNumber) : cardNumber;

  return (
    <div
      className={`relative flex aspect-[1.586/1] w-full max-w-sm flex-col justify-between overflow-hidden rounded-[22px] border border-white/25 p-6 text-white shadow-[0_24px_50px_-18px_rgba(15,23,42,0.5)] transition-transform duration-300 ${tier.bg}`}
    >
      {/* Decorative sheen */}
      <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase opacity-90">HDFC</p>
          <p className={`text-sm font-semibold tracking-[0.14em] ${tier.accent}`}>{tier.label}</p>
        </div>
        {status ? (
          <CardStatusBadge status={status} />
        ) : (
          <Wifi className="h-5 w-5 rotate-90 opacity-75" />
        )}
      </div>

      <div className="relative z-10 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-7 w-10 rounded-md border border-white/35 bg-gradient-to-br from-white/55 to-white/20 shadow-inner" />
          <Wifi className="h-4 w-4 rotate-90 opacity-70" />
        </div>

        <p className="font-mono text-lg font-medium tracking-[0.16em] sm:text-xl">
          {displayNumber}
        </p>
      </div>

      <div className="relative z-10 flex items-end justify-between">
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase opacity-70">Credit Limit</p>
          <p className="tabular-nums text-sm font-semibold">{formatMoney(creditLimitUsd)}</p>
        </div>
        {cardId && (
          <div className="text-right">
            <p className="text-[10px] tracking-[0.18em] uppercase opacity-70">Card ID</p>
            <p className="font-mono text-xs font-medium">{cardId}</p>
          </div>
        )}
      </div>
    </div>
  );
}
