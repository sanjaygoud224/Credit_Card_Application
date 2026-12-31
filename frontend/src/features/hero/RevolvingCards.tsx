import { useEffect, useRef, useState } from 'react';
import { Wifi } from 'lucide-react';
import { useCurrency } from '../../app/CurrencyContext';
import { CREST_PALETTES, PALETTE_ORDER, type CrestPaletteKey } from './palettes';

const CARD_NUMBERS: Record<CrestPaletteKey, string> = {
  ember: '5425 •••• •••• 9001',
  violet: '4539 •••• •••• 9003',
  aqua: '4111 •••• •••• 9002',
};

const ORBIT_SPEED_RAD_PER_SEC = 0.55;

export function RevolvingCards() {
  const { formatMoney } = useCurrency();
  const [angle, setAngle] = useState(0);
  const [activeKey, setActiveKey] = useState<CrestPaletteKey>('ember');
  const activeKeyRef = useRef<CrestPaletteKey>('ember');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    let currentAngle = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      currentAngle += ORBIT_SPEED_RAD_PER_SEC * dt;
      setAngle(currentAngle);

      // Determine whichever card is closest to front (highest cos)
      let bestKey: CrestPaletteKey = PALETTE_ORDER[0];
      let bestZ = -Infinity;
      for (let i = 0; i < PALETTE_ORDER.length; i += 1) {
        const z = Math.cos(currentAngle + (i * Math.PI * 2) / 3);
        if (z > bestZ) {
          bestZ = z;
          bestKey = PALETTE_ORDER[i];
        }
      }
      if (bestKey !== activeKeyRef.current) {
        activeKeyRef.current = bestKey;
        setActiveKey(bestKey);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const activePalette = CREST_PALETTES[activeKey];

  return (
    <section
      id="cards"
      className="relative flex min-h-[460px] items-center justify-center overflow-hidden border-t border-white/10 py-24 transition-colors duration-1000 sm:min-h-[520px]"
      style={{
        backgroundColor: '#07070c',
        backgroundImage: `radial-gradient(ellipse 65% 60% at 50% 52%, ${activePalette.cardGlow} 0%, transparent 72%)`,
      }}
    >
      {/* Ambient glowing horizontal orbit ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[140px] w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-1000"
        style={{
          borderColor: `${activePalette.accentHex}44`,
          boxShadow: `0 0 80px -12px ${activePalette.cardGlow}`,
        }}
      />

      {/* Revolving 3-card horizontal orbit stage */}
      <div
        className="relative flex h-[240px] w-full max-w-5xl items-center justify-center sm:h-[270px]"
        style={{ perspective: '1400px' }}
      >
        {PALETTE_ORDER.map((key, index) => {
          const palette = CREST_PALETTES[key];
          const cardAngle = angle + (index * Math.PI * 2) / 3;
          const sinA = Math.sin(cardAngle);
          const cosA = Math.cos(cardAngle); // +1 front, -1 back

          // Normalized depth 0 (back) -> 1 (front)
          const depth = (cosA + 1) / 2;
          const scale = 0.68 + depth * 0.36;
          const opacity = 0.4 + depth * 0.6;
          const xPct = sinA * 92; // percentage of card width for responsive horizontal circle
          const yPx = -cosA * 10; // gentle elliptical tilt
          const rotateY = sinA * -22;
          const zIndex = Math.round(depth * 100);
          const isFront = key === activeKey;

          return (
            <div
              key={key}
              className="absolute w-[250px] sm:w-[320px] aspect-[1.586/1] rounded-[22px] border p-5 text-white backdrop-blur-2xl sm:p-6"
              style={{
                background: palette.cardGradient,
                borderColor: isFront ? palette.cardRim : 'rgba(255,255,255,0.2)',
                boxShadow: isFront
                  ? `inset 0 1px 0 rgba(255,255,255,0.5), 0 30px 70px -16px rgba(0,0,0,0.85), 0 0 55px -12px ${palette.cardGlow}`
                  : '0 18px 40px -18px rgba(0,0,0,0.7)',
                transform: `translate3d(${xPct}%, ${yPx}px, 0) scale(${scale}) rotateY(${rotateY}deg)`,
                opacity,
                zIndex,
                willChange: 'transform, opacity',
              }}
            >
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.26em] text-white/85 uppercase">
                      HDFC
                    </p>
                    <p className="mt-0.5 text-xs font-semibold tracking-[0.14em] text-white uppercase sm:text-sm">
                      {palette.tierLabel}
                    </p>
                  </div>
                  <Wifi className="h-4.5 w-4.5 rotate-90 text-white/75" />
                </div>

                <div className="space-y-2.5">
                  <div
                    className="h-6 w-9 rounded-md border border-white/40 shadow-inner sm:h-7 sm:w-10"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, rgba(212,212,216,0.35) 50%, rgba(255,255,255,0.18) 100%)',
                    }}
                  />
                  <p className="font-mono text-sm font-medium tracking-[0.18em] text-white/95 sm:text-base">
                    {CARD_NUMBERS[key]}
                  </p>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[9px] tracking-[0.2em] text-white/60 uppercase">
                      Credit Limit
                    </p>
                    <p className="tabular-nums text-xs font-semibold text-white sm:text-sm">
                      {formatMoney(palette.limitUsd)}
                    </p>
                  </div>
                  <p className="text-[10px] font-medium text-white/80">{palette.scoreRange}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
