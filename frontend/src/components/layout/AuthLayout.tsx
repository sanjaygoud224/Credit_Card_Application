import { CreditCard, ShieldCheck, Zap, Lock } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { CurrencyToggle } from '../../app/CurrencyContext';
import { CrestWaterScene } from '../../features/hero/CrestWaterScene';
import { CREST_PALETTES } from '../../features/hero/palettes';

export function AuthLayout() {
  return (
    <div className="liquid-canvas grid min-h-screen grid-cols-1 lg:grid-cols-12">
      {/* Left liquid horizon branding panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#07070b] p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-90">
          <CrestWaterScene palette={CREST_PALETTES.ember} />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/45 via-black/15 to-black/70"
        />

        <Link to="/" className="relative z-10 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/10 backdrop-blur-md">
            <CreditCard className="h-5 w-5 text-white" />
          </div>
          <span className="text-base font-bold tracking-[0.2em] uppercase">HDFC</span>
        </Link>

        <div className="relative z-10 space-y-6">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            Your credit card, approved in minutes.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-white/75">
            Apply online with simple details, get an instant decision, reveal your card once, and
            activate it with your personal PIN.
          </p>

          <div className="grid gap-3 pt-2">
            {[
              { icon: Zap, title: 'Instant eligibility check', text: 'VISA, Gold, and Platinum tiers matched to your profile.' },
              { icon: ShieldCheck, title: 'Bank-grade privacy', text: 'Every session and personal detail stays protected.' },
              { icon: Lock, title: 'One-time card reveal', text: 'Activate safely with your personal 4-digit PIN.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-white/15 bg-black/30 p-3.5 backdrop-blur-xl transition hover:border-white/30"
                >
                  <Icon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-orange-300" />
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-white/70">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/55">
          © {new Date().getFullYear()} HDFC Bank Credit Card Portal
        </p>
      </div>

      {/* Right frosted form panel */}
      <div className="relative flex flex-col px-4 py-6 sm:px-8 lg:col-span-7">
        {/* Top-right currency toggle bar */}
        <div className="flex w-full items-center justify-between lg:justify-end">
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1d1d1f]">
              <CreditCard className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-sm font-bold tracking-[0.2em] text-[#1d1d1f] uppercase">
              HDFC
            </span>
          </Link>
          <CurrencyToggle tone="light" />
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <div className="w-full max-w-md animate-fade-in">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
