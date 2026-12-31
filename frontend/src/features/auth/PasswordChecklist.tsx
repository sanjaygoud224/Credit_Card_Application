import { Check, Circle } from 'lucide-react';
import { evaluatePassword } from '../../utils/validation';

const RULES = [
  { key: 'minLength', label: 'At least 8 characters' },
  { key: 'hasUpper', label: 'Uppercase letter (A–Z)' },
  { key: 'hasLower', label: 'Lowercase letter (a–z)' },
  { key: 'hasDigit', label: 'Number (0–9)' },
  { key: 'hasSymbol', label: 'Special character (!@#$...)' },
] as const;

export function PasswordChecklist({ password }: { password: string }) {
  const status = evaluatePassword(password);
  return (
    <ul className="grid grid-cols-1 gap-1 pt-1 sm:grid-cols-2">
      {RULES.map((rule) => {
        const passed = status[rule.key];
        return (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 text-xs ${
              passed ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            {passed ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
              <Circle className="h-2.5 w-2.5 shrink-0 text-slate-300" />
            )}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}
