import { useState, type FormEvent } from 'react';
import { Unlock } from 'lucide-react';
import { staffApi } from '../../api';
import { Alert, Button, Input, PageHeader, Panel } from '../../components/common';
import { useToast } from '../../app/ToastContext';
import type { UnlockCardResponse } from '../../types/api';
import { parseApiError } from '../../utils/errors';

export function UnlockCardPage() {
  const toast = useToast();
  const [cardId, setCardId] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<UnlockCardResponse | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResult(null);

    if (!cardId.trim() || !reason.trim()) {
      setErrorMsg('Both Card ID and unlock reason are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await staffApi.unlockCard(cardId.trim(), { reason: reason.trim() });
      setResult(res);
      toast.success(`Card ${res.cardId} unlocked successfully.`);
      setReason('');
    } catch (err) {
      setErrorMsg(parseApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        title="Unlock Locked Card"
        description="Unlock a card after verifying the customer's identity. Every unlock is recorded in the activity log."
      />

      <Panel className="space-y-5 p-6 sm:p-7">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}
        {result && (
          <Alert variant="success" title="Card unlocked">
            Card <strong className="font-mono">{result.cardId}</strong> is ready for the customer to
            set their PIN.
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Card ID"
            name="cardId"
            placeholder="CARD-9003"
            value={cardId}
            onChange={(e) => setCardId(e.target.value)}
            hint="Find the Card ID on the customer's approved application detail view."
            required
          />
          <Input
            label="Verification reason"
            name="reason"
            placeholder="Customer identity confirmed"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />
          <Button type="submit" loading={submitting} size="lg" className="w-full">
            <Unlock className="h-4 w-4" />
            Unlock Card
          </Button>
        </form>
      </Panel>
    </div>
  );
}
