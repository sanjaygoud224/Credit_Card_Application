import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { pinApi } from '../../api';
import { Alert, Button, Input, PageHeader, Panel } from '../../components/common';
import { useToast } from '../../app/ToastContext';
import { parseApiError } from '../../utils/errors';
import { isValidPin } from '../../utils/validation';

interface PinNavState {
  cardNumber?: string;
  firstTimePin?: string;
}

export function ChangePinPage() {
  const location = useLocation();
  const navState = (location.state as PinNavState | null) ?? {};
  const toast = useToast();

  const [cardNumber, setCardNumber] = useState(navState.cardNumber ?? '');
  const [firstTimePin, setFirstTimePin] = useState(navState.firstTimePin ?? '');
  const [identityNumber, setIdentityNumber] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const localErrors: Record<string, string> = {};
    if (!cardNumber.replace(/\s+/g, '')) localErrors.cardNumber = 'Card number is required.';
    if (!isValidPin(firstTimePin)) localErrors.firstTimePin = 'Enter the 4-digit temporary PIN.';
    if (!identityNumber.trim()) localErrors.identityNumber = 'Identity number is required.';
    if (!isValidPin(newPin)) localErrors.newPin = 'New PIN must be exactly 4 digits.';
    if (newPin !== confirmPin) localErrors.confirmPin = 'PINs do not match.';

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await pinApi.changeFirstTimePin({
        cardNumber: cardNumber.replace(/\s+/g, ''),
        firstTimePin: firstTimePin.trim(),
        identityNumber: identityNumber.trim(),
        newPin,
        confirmPin,
      });
      setSuccessMsg(`${res.message}. Card status is now ${res.cardStatus}.`);
      toast.success('Card PIN updated! Your card is now ACTIVE.');
      setCardNumber('');
      setFirstTimePin('');
      setIdentityNumber('');
      setNewPin('');
      setConfirmPin('');
    } catch (err) {
      const parsed = parseApiError(err);
      setFieldErrors(parsed.fieldErrors);
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        title="Change First-Time PIN"
        description="Verify your card details and replace your temporary PIN to activate your card."
      />

      {successMsg ? (
        <Panel className="space-y-4 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Your card is now active!</h2>
          <p className="text-sm text-slate-600">{successMsg}</p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/cards">
              <Button>View My Cards</Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="secondary">Back to Overview</Button>
            </Link>
          </div>
        </Panel>
      ) : (
        <Panel className="space-y-5 p-6 sm:p-7">
          <Alert variant="warning">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                For security, entering incorrect verification details <strong>3 times</strong> will
                temporarily lock your card.
              </span>
            </div>
          </Alert>

          {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full card number"
              name="cardNumber"
              placeholder="4111111111111111"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              error={fieldErrors.cardNumber}
              required
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="First-time PIN"
                type="password"
                name="firstTimePin"
                inputMode="numeric"
                maxLength={4}
                placeholder="4827"
                value={firstTimePin}
                onChange={(e) => setFirstTimePin(e.target.value)}
                error={fieldErrors.firstTimePin}
                required
              />
              <Input
                label="Identity document number"
                name="identityNumber"
                placeholder="X1234567"
                value={identityNumber}
                onChange={(e) => setIdentityNumber(e.target.value)}
                error={fieldErrors.identityNumber}
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <Input
                label="New 4-digit PIN"
                type="password"
                name="newPin"
                inputMode="numeric"
                maxLength={4}
                placeholder="7391"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                error={fieldErrors.newPin}
                required
              />
              <Input
                label="Confirm new PIN"
                type="password"
                name="confirmPin"
                inputMode="numeric"
                maxLength={4}
                placeholder="7391"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                error={fieldErrors.confirmPin}
                required
              />
            </div>

            <div className="pt-2">
              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Activate Card & Update PIN
              </Button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
