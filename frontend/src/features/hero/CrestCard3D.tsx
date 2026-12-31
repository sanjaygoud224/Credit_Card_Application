import { useRef, useState, type PointerEvent } from 'react';
import { ShieldCheck, Wifi } from 'lucide-react';
import { useCurrency } from '../../app/CurrencyContext';
import type { CrestPalette } from './palettes';

interface CrestCard3DProps {
  palette: CrestPalette;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
}

const SWIPE_THRESHOLD_PX = 55;
const CLICK_THRESHOLD_PX = 10;

export function CrestCard3D({ palette, onSwipeNext, onSwipePrev }: CrestCard3DProps) {
  const { formatMoney } = useCurrency();
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 4, ry: -8, gx: 30, gy: 24, hovered: false });
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const movedDistRef = useRef(0);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    movedDistRef.current = 0;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 24;
    const rx = (0.5 - py) * 18;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, hovered: true });

    if (dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      movedDistRef.current = Math.max(movedDistRef.current, Math.hypot(dx, dy));
      // Dampen drag offset for smooth tactile feel
      setDragX(Math.max(-130, Math.min(130, dx * 0.72)));
    }
  };

  const finishInteraction = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const moved = movedDistRef.current;

    if (e.currentTarget.hasPointerCapture(dragStartRef.current.pointerId)) {
      e.currentTarget.releasePointerCapture(dragStartRef.current.pointerId);
    }

    dragStartRef.current = null;
    setDragging(false);
    setDragX(0);

    if (dx <= -SWIPE_THRESHOLD_PX) {
      onSwipeNext();
      setFlipped(false);
    } else if (dx >= SWIPE_THRESHOLD_PX) {
      onSwipePrev();
      setFlipped(false);
    } else if (moved < CLICK_THRESHOLD_PX) {
      setFlipped((prev) => !prev);
    }
  };

  const handlePointerLeave = () => {
    if (!dragStartRef.current) {
      setTilt({ rx: 4, ry: -8, gx: 30, gy: 24, hovered: false });
    }
  };

  const rotateY = (flipped ? 180 : 0) + (dragging ? dragX * 0.12 : tilt.ry);
  const rotateX = dragging ? 0 : tilt.rx;

  return (
    <div
      className="relative flex items-center justify-center select-none touch-none"
      style={{ perspective: '1400px' }}
    >
      {/* Ambient aura behind the bevelled card */}
      <div
        className="pointer-events-none absolute h-48 w-72 rounded-full blur-3xl transition-all duration-700 sm:h-56 sm:w-96"
        style={{ background: palette.cardGlow }}
      />

      <div
        role="button"
        tabIndex={0}
        aria-label={`${palette.tierLabel} HDFC credit card. Click to flip, drag left or right to switch finish.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishInteraction}
        onPointerCancel={finishInteraction}
        onPointerLeave={handlePointerLeave}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((prev) => !prev);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            onSwipeNext();
            setFlipped(false);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            onSwipePrev();
            setFlipped(false);
          }
        }}
        className={`relative aspect-[1.586/1] w-[310px] sm:w-[390px] outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-[24px] ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          transformStyle: 'preserve-3d',
          transition: dragging
            ? 'none'
            : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
          transform: `translateX(${dragX}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        }}
      >
        {/* ================= FRONT FACE ================= */}
        <div
          className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-[24px] border p-6 text-white backdrop-blur-2xl transition-colors duration-500 sm:p-7"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background: palette.cardGradient,
            borderColor: palette.cardRim,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.48), inset 0 -1px 0 rgba(255,255,255,0.14), 0 28px 65px -16px rgba(0,0,0,0.72), 0 18px 46px -18px ${palette.cardGlow}`,
          }}
        >
          {/* Specular moving sheen on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.hovered ? 0.95 : 0.45,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 28%, transparent 60%)`,
            }}
          />

          {/* Subtle engraved diagonal reflection lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(125deg, transparent 42%, rgba(255,255,255,0.9) 42.3%, transparent 42.6%), linear-gradient(125deg, transparent 58%, rgba(255,255,255,0.8) 58.3%, transparent 58.6%)',
            }}
          />

          {/* Top row */}
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.26em] text-white/85 uppercase">
                HDFC
              </p>
              <p className="mt-0.5 text-sm font-semibold tracking-[0.14em] text-white uppercase">
                {palette.tierLabel}
              </p>
            </div>
            <Wifi className="h-5 w-5 rotate-90 text-white/75" />
          </div>

          {/* Chip & number */}
          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3">
              <div
                className="h-7 w-10 rounded-md border border-white/40 shadow-inner"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, rgba(212,212,216,0.35) 50%, rgba(255,255,255,0.18) 100%)',
                }}
              />
              <span className="text-[11px] font-medium tracking-[0.18em] text-white/65 uppercase">
                {palette.name} Edition
              </span>
            </div>

            <p className="font-mono text-base font-medium tracking-[0.2em] text-white/95 sm:text-lg">
              4539 •••• •••• 9001
            </p>
          </div>

          {/* Bottom row */}
          <div className="relative z-10 flex items-end justify-between">
            <div>
              <p className="text-[9px] tracking-[0.22em] text-white/60 uppercase">Credit Limit</p>
              <p className="tabular-nums text-sm font-semibold text-white">
                {formatMoney(palette.limitUsd)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] tracking-[0.22em] text-white/60 uppercase">Eligibility</p>
              <p className="text-xs font-medium text-white/90">{palette.scoreRange}</p>
            </div>
          </div>
        </div>

        {/* ================= BACK FACE ================= */}
        <div
          className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-[24px] border text-white backdrop-blur-2xl transition-colors duration-500"
          style={{
            transform: 'rotateY(180deg)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background: palette.cardBackGradient,
            borderColor: palette.cardRim,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4), 0 28px 65px -16px rgba(0,0,0,0.72), 0 18px 46px -18px ${palette.cardGlow}`,
          }}
        >
          {/* Magnetic stripe */}
          <div className="mt-6 h-10 w-full bg-black/85 shadow-inner sm:h-11" />

          {/* Signature & CVV strip */}
          <div className="space-y-3 px-6 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-9 flex-1 items-center rounded-md bg-white/90 px-3 text-[11px] font-medium italic tracking-wide text-slate-500">
                Authorized Signature
              </div>
              <div className="flex h-9 w-16 flex-col items-center justify-center rounded-md bg-white text-slate-900 shadow-inner">
                <span className="text-[8px] font-semibold tracking-wider text-slate-500 uppercase">
                  CVV
                </span>
                <span className="font-mono text-xs font-bold tracking-widest">•••</span>
              </div>
            </div>

            <p className="text-[10px] leading-relaxed text-white/65">
              This card is issued by HDFC Bank. Use of this card is governed by the HDFC Cardholder
              Agreement. Never share your PIN or one-time verification details with anyone.
            </p>
          </div>

          {/* Bottom band */}
          <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 text-[10px] text-white/70 sm:px-7">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: palette.accentHex }} />
              <span>24×7 Card Support · 1800-HDFC-CARD</span>
            </div>
            <span className="font-semibold tracking-[0.2em] text-white/85 uppercase">
              {palette.tierLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
