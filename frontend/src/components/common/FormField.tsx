import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';

interface FieldWrapperProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FieldWrapper({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-[#1d1d1f]/85">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, required, className = '', ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <FieldWrapper label={label} htmlFor={inputId} error={error} hint={hint} required={required}>
        <input
          ref={ref}
          id={inputId}
          required={required}
          className={`block w-full rounded-xl border bg-white/90 px-3.5 py-2.5 text-sm text-[#1d1d1f] shadow-2xs transition-all placeholder:text-slate-400 focus:bg-white focus:outline-2 focus:-outline-offset-1 ${
            error
              ? 'border-rose-400 focus:outline-rose-500'
              : 'border-slate-200/90 focus:border-[#0071e3] focus:outline-[#0071e3]/60'
          } disabled:bg-slate-50 disabled:text-slate-500 ${className}`}
          {...props}
        />
      </FieldWrapper>
    );
  },
);
Input.displayName = 'Input';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, id, required, className = '', children, ...props }, ref) => {
    const selectId = id ?? props.name;
    return (
      <FieldWrapper label={label} htmlFor={selectId} error={error} hint={hint} required={required}>
        <select
          ref={ref}
          id={selectId}
          required={required}
          className={`block w-full rounded-xl border bg-white/90 px-3.5 py-2.5 text-sm text-[#1d1d1f] shadow-2xs transition-all focus:bg-white focus:outline-2 focus:-outline-offset-1 ${
            error
              ? 'border-rose-400 focus:outline-rose-500'
              : 'border-slate-200/90 focus:border-[#0071e3] focus:outline-[#0071e3]/60'
          } disabled:bg-slate-50 disabled:text-slate-500 ${className}`}
          {...props}
        >
          {children}
        </select>
      </FieldWrapper>
    );
  },
);
Select.displayName = 'Select';
