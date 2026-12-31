import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  EyeOff,
  KeyRound,
  Lock,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CurrencyToggle, useCurrency } from '../app/CurrencyContext';
import { CrestCard3D } from '../features/hero/CrestCard3D';
import { CrestWaterScene } from '../features/hero/CrestWaterScene';
import { RevolvingCards } from '../features/hero/RevolvingCards';
import {
  CREST_PALETTES,
  isCrestPaletteKey,
  PALETTE_ORDER,
  type CrestPaletteKey,
} from '../features/hero/palettes';
import { useAuth } from '../hooks/useAuth';
import { getHomePathForRole } from '../utils/format';

export function LandingPage() {
  const { user } = useAuth();
  const { formatMoney } = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();

  const paletteKey: CrestPaletteKey = useMemo(() => {
    const param = searchParams.get('palette');
    return isCrestPaletteKey(param) ? param : 'ember';
  }, [searchParams]);

  const palette = CREST_PALETTES[paletteKey];
  const currentIdx = PALETTE_ORDER.indexOf(paletteKey);

  const selectPalette = (key: CrestPaletteKey) => {
    const next = new URLSearchParams(searchParams);
    next.set('palette', key);
    setSearchParams(next, { replace: true });
  };

  const handleNext = () => {
    selectPalette(PALETTE_ORDER[(currentIdx + 1) % PALETTE_ORDER.length]);
  };

  const handlePrev = () => {
    selectPalette(PALETTE_ORDER[(currentIdx - 1 + PALETTE_ORDER.length) % PALETTE_ORDER.length]);
  };

  const primaryCtaTo = user ? getHomePathForRole(user.role) : '/register';
  const primaryCtaLabel = user ? 'Open Portal' : 'Apply now';

  return (
    <div className="min-h-screen bg-[#07070b] text-white selection:bg-white/20">
      {/* ================= FULL-SCREEN HERO ================= */}
      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden">
        {/* Live sunset water horizon background */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <CrestWaterScene palette={palette} />
        </div>

        {/* Subtle legibility gradient at top & bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/40 via-transparent to-black/65"
        />

        {/* Editorial top navbar */}
        <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 backdrop-blur-md transition group-hover:bg-white/20">
              <CreditCard className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold tracking-[0.2em] text-white uppercase">HDFC</span>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-medium tracking-wider text-white/75 uppercase md:flex">
            <a href="#benefits" className="transition hover:text-white">
              Benefits
            </a>
            <a href="#cards" className="transition hover:text-white">
              Card Tiers
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How it Works
            </a>
            <a href="#security" className="transition hover:text-white">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <CurrencyToggle tone="dark" />
            {!user && (
              <Link
                to="/login"
                className="hidden rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-md transition hover:border-white/40 hover:bg-white/15 sm:inline-flex"
              >
                Sign in
              </Link>
            )}
            <Link
              to={primaryCtaTo}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${palette.buttonBg} ${palette.buttonHover}`}
            >
              {primaryCtaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {/* Top-corner editorial statements */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-start justify-between px-5 pt-2 sm:px-8">
          <ul className="hidden space-y-1.5 text-[11px] font-medium tracking-wider text-white/75 uppercase sm:block">
            <li className="flex items-center gap-2">
              <span
                className="h-1 w-1 rounded-full transition-colors duration-500"
                style={{ backgroundColor: palette.accentHex }}
              />
              Instant eligibility decision
            </li>
            <li className="flex items-center gap-2">
              <span
                className="h-1 w-1 rounded-full transition-colors duration-500"
                style={{ backgroundColor: palette.accentHex }}
              />
              Limits up to {formatMoney(40000)}
            </li>
            <li className="flex items-center gap-2">
              <span
                className="h-1 w-1 rounded-full transition-colors duration-500"
                style={{ backgroundColor: palette.accentHex }}
              />
              Protected one-time card reveal
            </li>
          </ul>

          <div className="hidden max-w-[260px] text-right sm:block">
            <p className="text-[11px] leading-relaxed text-white/75">
              Bank-grade protection at every step — from private account sign-in to secure PIN
              activation.
            </p>
          </div>
        </div>

        {/* Center floating swipeable & flippable 3D credit card */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 sm:py-10">
          <div className="flex w-full max-w-2xl items-center justify-center gap-3 sm:gap-8">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous card finish"
              className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 backdrop-blur-md transition hover:scale-105 hover:border-white/45 hover:bg-white/15 hover:text-white sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="animate-fade-in">
              <CrestCard3D
                palette={palette}
                onSwipeNext={handleNext}
                onSwipePrev={handlePrev}
              />
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next card finish"
              className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 backdrop-blur-md transition hover:scale-105 hover:border-white/45 hover:bg-white/15 hover:text-white sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Minimal dot indicators & subtle interaction hint */}
          <div className="mt-6 flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Card finishes">
              {PALETTE_ORDER.map((key) => {
                const item = CREST_PALETTES[key];
                const active = key === paletteKey;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${item.name} — ${item.tierLabel}`}
                    onClick={() => selectPalette(key)}
                    className={`cursor-pointer rounded-full transition-all duration-300 ${
                      active ? 'h-2 w-8' : 'h-2 w-2 bg-white/30 hover:bg-white/60'
                    }`}
                    style={active ? { backgroundColor: item.accentHex } : undefined}
                  />
                );
              })}
            </div>

            <p className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-white/60 uppercase">
              <RotateCw className="h-3 w-3" />
              Click card to flip · Swipe to change card
            </p>
          </div>
        </div>

        {/* Bottom editorial headline & clean CTAs */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 pb-9 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:pb-12">
          <div className="max-w-2xl space-y-3">
            <p
              className="text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors duration-500"
              style={{ color: palette.accentHex }}
            >
              HDFC {palette.tierLabel} · {palette.name} Finish · {formatMoney(palette.limitUsd)}
            </p>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your credit card, approved in minutes.
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
              Apply online with simple details, get an instant decision, reveal your card once, and
              activate it with your personal PIN.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={primaryCtaTo}
              className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-lg transition hover:scale-[1.02] ${palette.buttonBg} ${palette.buttonHover}`}
            >
              {primaryCtaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/20"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ================= REVOLVING 3-CARD ORBIT ================= */}
      <RevolvingCards />

      {/* ================= HOW IT WORKS (WITH HOVERS) ================= */}
      <section id="how-it-works" className="border-t border-white/10 bg-[#07070b] py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p
            className="text-[11px] font-semibold tracking-[0.22em] uppercase"
            style={{ color: palette.accentHex }}
          >
            How It Works
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            From application to active card in four simple steps.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: Sparkles,
                title: 'Submit Application',
                text: 'Share your basic personal, employment, and identity details online in minutes.',
              },
              {
                step: '02',
                icon: Zap,
                title: 'Instant Review',
                text: 'We evaluate your eligibility automatically and share your decision right away.',
              },
              {
                step: '03',
                icon: EyeOff,
                title: 'View Card Once',
                text: 'Reveal your newly issued card number and temporary PIN securely a single time.',
              },
              {
                step: '04',
                icon: KeyRound,
                title: 'Set Personal PIN',
                text: 'Confirm your identity, choose your own 4-digit PIN, and start using your card.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 ease-out hover:-translate-y-2 hover:border-white/30 hover:bg-white/[0.07] hover:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.85)]"
                >
                  {/* Soft accent glow revealed on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-35"
                    style={{ backgroundColor: palette.accentHex }}
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white/60 transition-colors duration-300 group-hover:border-white/40 group-hover:text-white"
                    >
                      Step {item.step}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 transition-all duration-300 group-hover:scale-110 group-hover:border-white/30 group-hover:bg-white/15">
                      <Icon
                        className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-6"
                        style={{ color: palette.accentHex }}
                      />
                    </div>
                  </div>

                  <h3 className="relative z-10 mt-6 text-base font-semibold text-white transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="relative z-10 mt-2 text-xs leading-relaxed text-white/60 transition-colors duration-300 group-hover:text-white/80">
                    {item.text}
                  </p>

                  {/* Bottom accent line expanding on hover */}
                  <div
                    aria-hidden="true"
                    className="mt-6 h-[2px] w-0 rounded-full transition-all duration-500 ease-out group-hover:w-full"
                    style={{ backgroundColor: palette.accentHex }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= SECURITY & BENEFITS ================= */}
      <section id="security" className="liquid-dark-section border-t border-white/10 py-24">
        <div id="benefits" className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <p
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
                style={{ color: palette.accentHex }}
              >
                Built for Trust
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Designed around bank-grade protection.
              </h2>
              <p className="text-sm leading-relaxed text-white/65">
                Every HDFC card journey keeps your personal identity, card details, and account
                activity safe and private.
              </p>
              <div className="pt-2">
                <Link
                  to={primaryCtaTo}
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition hover:scale-[1.02] ${palette.buttonBg} ${palette.buttonHover}`}
                >
                  {primaryCtaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Protected Sessions',
                  text: 'Your sign-in stays private with automatic session security and safe sign-out.',
                },
                {
                  icon: Lock,
                  title: 'Smart Lockout Protection',
                  text: 'Accounts and cards pause automatically after repeated incorrect attempts.',
                },
                {
                  icon: EyeOff,
                  title: 'One-Time Card Reveal',
                  text: 'Sensitive card numbers and temporary PINs are shown once and cleared immediately.',
                },
                {
                  icon: CreditCard,
                  title: 'Dedicated Portals',
                  text: 'Tailored experiences for cardholders, review officers, and administrators.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="group rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.06]"
                  >
                    <Icon
                      className="h-5 w-5 transition-transform duration-300 group-hover:scale-110"
                      style={{ color: palette.accentHex }}
                    />
                    <h3 className="mt-3 text-sm font-semibold text-white">{card.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/60">{card.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#050508] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-xs text-white/50 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-white/60" />
            <span>© {new Date().getFullYear()} HDFC Bank Credit Card Portal</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="transition hover:text-white">
              Sign in
            </Link>
            <Link to="/register" className="transition hover:text-white">
              Apply now
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
