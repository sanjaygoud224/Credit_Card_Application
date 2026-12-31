import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { USE_MOCKS } from '../../api';
import { Alert, Button, Input, Panel } from '../../components/common';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../app/ToastContext';
import { parseApiError } from '../../utils/errors';
import { getHomePathForRole } from '../../utils/format';

const DEMO_ACCOUNTS = [
  { label: 'Customer (Asha — card ready)', email: 'asha@example.com', pass: 'Str0ng@Pass' },
  { label: 'Customer (Ravi — docs req.)', email: 'ravi@example.com', pass: 'Str0ng@Pass' },
  { label: 'Customer (Priya — locked card)', email: 'priya@example.com', pass: 'Str0ng@Pass' },
  { label: 'Credit Officer (Meena)', email: 'meena@bank.example', pass: 'Temp@1234' },
  { label: 'Admin (Arjun)', email: 'admin@bank.example', pass: 'Admin@1234' },
];

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const profile = await login({ email, password });
      toast.success(`Welcome back, ${profile.firstName}!`);
      navigate(getHomePathForRole(profile.role), { replace: true });
    } catch (err) {
      const parsed = parseApiError(err);
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <Panel className="p-7 sm:p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1d1d1f]">Sign in to HDFC</h2>
          <p className="mt-1 text-sm text-slate-500">
            Access your credit card applications, cards, or staff workspace.
          </p>
        </div>

        {errorMsg && (
          <Alert variant="error" className="mb-4">
            {errorMsg}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New customer?{' '}
          <Link to="/register" className="font-semibold text-blue-700 hover:text-blue-800">
            Create an account
          </Link>
        </p>
      </Panel>

      {USE_MOCKS && (
        <Panel className="p-4">
          <p className="mb-2.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Quick sign-in accounts
          </p>
          <div className="grid gap-1.5">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => {
                  setEmail(acct.email);
                  setPassword(acct.pass);
                  setErrorMsg(null);
                }}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left text-xs transition hover:border-blue-300 hover:bg-blue-50/50"
              >
                <span className="font-medium text-slate-700">{acct.label}</span>
                <span className="font-mono text-[11px] text-slate-500">{acct.email}</span>
              </button>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
