import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../api';
import { Alert, Button, Input, PageHeader, Panel } from '../../components/common';
import { PasswordChecklist } from '../../features/auth/PasswordChecklist';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../app/ToastContext';
import { parseApiError } from '../../utils/errors';
import { isStrongPassword } from '../../utils/validation';

export function ChangePasswordPage() {
  const { clearSession } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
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
    if (!form.currentPassword) localErrors.currentPassword = 'Current password is required';
    if (!isStrongPassword(form.newPassword)) {
      localErrors.newPassword = 'New password does not meet all security requirements';
    }
    if (form.newPassword !== form.confirmPassword) {
      localErrors.confirmPassword = 'Passwords do not match';
    }
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.changePassword(form);
      clearSession();
      toast.success('Password updated. Please sign in with your new password.');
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
    <div className="max-w-xl">
      <PageHeader
        title="Account Security"
        description="Changing your password revokes all active sessions and signs you out."
      />

      <Panel className="p-6 sm:p-7">
        {errorMsg && (
          <Alert variant="error" className="mb-4">
            {errorMsg}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Current password"
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={(e) => update('currentPassword', e.target.value)}
            error={fieldErrors.currentPassword}
            required
          />

          <div>
            <Input
              label="New password"
              type="password"
              name="newPassword"
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) => update('newPassword', e.target.value)}
              error={fieldErrors.newPassword}
              required
            />
            <PasswordChecklist password={form.newPassword} />
          </div>

          <Input
            label="Confirm new password"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            error={fieldErrors.confirmPassword}
            required
          />

          <div className="pt-2">
            <Button type="submit" loading={submitting}>
              Update password
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
