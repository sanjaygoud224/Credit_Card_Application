import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0071e3] text-white hover:bg-[#0077ed] active:scale-[0.985] focus-visible:outline-[#0071e3] shadow-[0_6px_18px_-6px_rgba(0,113,227,0.55)] disabled:bg-[#0071e3]/50',
  secondary:
    'bg-white/85 text-[#1d1d1f] ring-1 ring-inset ring-slate-200/90 backdrop-blur-md hover:bg-white active:scale-[0.985] focus-visible:outline-slate-400 shadow-xs disabled:bg-slate-50 disabled:text-slate-400',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.985] focus-visible:outline-rose-600 shadow-sm disabled:bg-rose-300',
  ghost:
    'text-slate-600 hover:bg-slate-900/[0.05] hover:text-[#1d1d1f] focus-visible:outline-slate-400 disabled:text-slate-300',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs gap-1.5 rounded-full',
  md: 'px-4.5 py-2 text-sm gap-2 rounded-full',
  lg: 'px-6 py-2.5 text-sm gap-2 rounded-full',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', loading = false, disabled, className = '', children, ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex cursor-pointer items-center justify-center font-medium tracking-[-0.01em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
