import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Input, Panel } from '../../components/common';
import { PasswordChecklist } from '../../features/auth/PasswordChecklist';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../app/ToastContext';
import { parseApiError } from '../../utils/errors';
import { isStrongPassword, isValidEmail } from '../../utils/validation';

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const localErrors: Record<string, string> = {};
    if (!form.firstName.trim()) localErrors.firstName = 'First name is required';
    if (!form.lastName.trim()) localErrors.lastName = 'Last name is required';
    if (!isValidEmail(form.email)) localErrors.email = 'Enter a valid email address';
    if (!isStrongPassword(form.password)) {
      localErrors.password = 'Password does not meet all security requirements';
    }
    if (form.password !== form.confirmPassword) {
      localErrors.confirmPassword = 'Passwords do not match';
    }
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created! Please sign in to continue.');
      navigate('/login', { replace: true });
    } catch (err) {
      const parsed = parseApiError(err);
      setFieldErrors(parsed.fieldErrors);
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Panel className="p-7 sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-[#1d1d1f]">Create your account</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign up to apply for an HDFC credit card online.
        </p>
      </div>

      {errorMsg && (
        <Alert variant="error" className="mb-4">
          {errorMsg}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            name="firstName"
            placeholder="Asha"
            value={form.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            error={fieldErrors.firstName}
            required
          />
          <Input
            label="Last name"
            name="lastName"
            placeholder="Rao"
            value={form.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            error={fieldErrors.lastName}
            required
          />
        </div>

        <Input
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="asha@example.com"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          error={fieldErrors.email}
          required
        />

        <div>
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Str0ng@Pass"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            error={fieldErrors.password}
            required
          />
          <PasswordChecklist password={form.password} />
        </div>

        <Input
          label="Confirm password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={form.confirmPassword}
          onChange={(e) => update('confirmPassword', e.target.value)}
          error={fieldErrors.confirmPassword}
          required
        />

        <Button type="submit" loading={submitting} className="w-full" size="lg">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-blue-700 hover:text-blue-800">
          Sign in
        </Link>
      </p>
    </Panel>
  );
}
