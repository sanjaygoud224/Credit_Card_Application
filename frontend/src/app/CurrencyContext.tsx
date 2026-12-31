import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type CurrencyCode = 'USD' | 'INR';

// Display conversion rate (backend API remains in USD)
export const USD_TO_INR_RATE = 84;

const CURRENCY_STORAGE_KEY = 'hdfc_display_currency';

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (next: CurrencyCode) => void;
  toggleCurrency: () => void;
  formatMoney: (amountUsd: number | null | undefined) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

function readInitialCurrency(): CurrencyCode {
  try {
    const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (saved === 'USD' || saved === 'INR') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'USD';
}

export function formatMoneyInCurrency(
  amountUsd: number | null | undefined,
  currency: CurrencyCode,
): string {
  if (amountUsd == null) return '—';
  if (currency === 'INR') {
    const inr = Math.round(amountUsd * USD_TO_INR_RATE);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(inr);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amountUsd);
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(readInitialCurrency);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyState((prev) => {
      const next: CurrencyCode = prev === 'USD' ? 'INR' : 'USD';
      try {
        localStorage.setItem(CURRENCY_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const formatMoney = useCallback(
    (amountUsd: number | null | undefined) => formatMoneyInCurrency(amountUsd, currency),
    [currency],
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({ currency, setCurrency, toggleCurrency, formatMoney }),
    [currency, setCurrency, toggleCurrency, formatMoney],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used inside a CurrencyProvider');
  }
  return ctx;
}

export function CurrencyToggle({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { currency, setCurrency } = useCurrency();

  const wrapperCls =
    tone === 'dark'
      ? 'border-white/20 bg-white/10 backdrop-blur-xl'
      : 'border-slate-200/80 bg-slate-100/80 backdrop-blur-md shadow-inner';

  const activeCls =
    tone === 'dark'
      ? 'bg-white text-slate-950 shadow-sm'
      : 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/70';

  const idleCls =
    tone === 'dark'
      ? 'text-white/70 hover:text-white'
      : 'text-slate-500 hover:text-slate-900';

  return (
    <div
      role="group"
      aria-label="Currency selector"
      className={`inline-flex items-center rounded-full border p-0.5 text-[11px] font-semibold tracking-wide transition ${wrapperCls}`}
    >
      {(['USD', 'INR'] as const).map((code) => {
        const active = currency === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setCurrency(code)}
            aria-pressed={active}
            className={`cursor-pointer rounded-full px-2.5 py-1 transition-all duration-200 ${
              active ? activeCls : idleCls
            }`}
          >
            {code === 'USD' ? '$ USD' : '₹ INR'}
          </button>
        );
      })}
    </div>
  );
}
