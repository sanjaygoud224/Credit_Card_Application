import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { applicationsApi } from '../../api';
import { Alert, Button, Input, PageHeader, Panel, Select } from '../../components/common';
import { useCurrency, USD_TO_INR_RATE } from '../../app/CurrencyContext';
import { useToast } from '../../app/ToastContext';
import type { EmploymentType, IdentityType } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { isAdult } from '../../utils/validation';

export function ApplyCardPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const { formatMoney } = useCurrency();
  const [dateOfBirth, setDateOfBirth] = useState('1995-04-12');
  const [mobile, setMobile] = useState('');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('SALARIED');
  const [employerName, setEmployerName] = useState('');
  const [annualSalaryUsd, setAnnualSalaryUsd] = useState('');
  const [existingCardCount, setExistingCardCount] = useState('0');
  const [identityType, setIdentityType] = useState<IdentityType>('PASSPORT');
  const [identityNumber, setIdentityNumber] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const localErrors: Record<string, string> = {};
    const salaryNum = Number(annualSalaryUsd);
    const cardsNum = Number(existingCardCount);

    if (!isAdult(dateOfBirth)) {
      localErrors.dateOfBirth = 'You must be at least 18 years old to apply.';
    }
    if (!mobile.trim()) {
      localErrors.mobile = 'Mobile number is required.';
    }
    if (!Number.isFinite(salaryNum) || salaryNum <= 0) {
      localErrors['employment.annualSalaryUsd'] = 'Annual salary must be greater than 0.';
    }
    if (!Number.isInteger(cardsNum) || cardsNum < 0) {
      localErrors['employment.existingCardCount'] = 'Enter 0 or a positive whole number.';
    }
    if (!identityNumber.trim()) {
      localErrors['identity.number'] = 'Identity document number is required.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await applicationsApi.submit({
        dateOfBirth,
        mobile: mobile.trim(),
        employment: {
          type: employmentType,
          employerName: employerName.trim() || null,
          annualSalaryUsd: salaryNum,
          existingCardCount: cardsNum,
        },
        identity: {
          type: identityType,
          number: identityNumber.trim(),
        },
      });
      toast.success(`Application ${res.applicationId} submitted!`);
      navigate(`/applications/${encodeURIComponent(res.applicationId)}`);
    } catch (err) {
      const parsed = parseApiError(err);
      setFieldErrors(parsed.fieldErrors);
      setErrorMsg(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Apply for a Credit Card"
        description="Complete your personal, employment, and identity details for automated credit scoring."
      />

      {/* Card tier guide */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { tier: 'VISA', score: 'Score 150–299', limitUsd: 10000, cls: 'border-cyan-200/80 bg-cyan-50/70 text-cyan-950' },
          { tier: 'GOLD', score: 'Score 300–499', limitUsd: 20000, cls: 'border-purple-200/80 bg-purple-50/70 text-purple-950' },
          { tier: 'PLATINUM', score: 'Score 500+', limitUsd: 40000, cls: 'border-orange-200/80 bg-orange-50/70 text-orange-950' },
        ].map((item) => (
          <div key={item.tier} className={`rounded-2xl border px-4 py-3.5 backdrop-blur-md transition hover:-translate-y-0.5 ${item.cls}`}>
            <p className="text-[11px] font-bold tracking-[0.18em]">{item.tier}</p>
            <p className="mt-0.5 tabular-nums text-sm font-semibold">
              {formatMoney(item.limitUsd)} limit
            </p>
            <p className="text-xs opacity-75">{item.score}</p>
          </div>
        ))}
      </div>

      <Panel className="p-6 sm:p-8">
        {errorMsg && (
          <Alert variant="error" className="mb-5">
            {errorMsg}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal */}
          <section className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
              Personal Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Date of birth"
                type="date"
                name="dateOfBirth"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                error={fieldErrors.dateOfBirth}
                hint="Applicants must be 18 or older."
                required
              />
              <Input
                label="Mobile number"
                type="tel"
                name="mobile"
                placeholder="+919000000000"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                error={fieldErrors.mobile}
                required
              />
            </div>
          </section>

          {/* Employment */}
          <section className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
              Employment & Income
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Employment type"
                name="employmentType"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                required
              >
                <option value="SALARIED">Salaried</option>
                <option value="SELF_EMPLOYED">Self-Employed</option>
              </Select>
              <Input
                label="Employer name"
                name="employerName"
                placeholder={employmentType === 'SALARIED' ? 'Example Ltd' : 'Optional'}
                value={employerName}
                onChange={(e) => setEmployerName(e.target.value)}
                hint="Optional for self-employed applicants."
              />
              <Input
                label="Annual salary (USD)"
                type="number"
                name="annualSalaryUsd"
                min={1}
                step="any"
                placeholder="90000"
                value={annualSalaryUsd}
                onChange={(e) => setAnnualSalaryUsd(e.target.value)}
                error={fieldErrors['employment.annualSalaryUsd']}
                hint={
                  Number(annualSalaryUsd) > 0
                    ? `Approx. ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(Number(annualSalaryUsd) * USD_TO_INR_RATE))} per year`
                    : 'Enter annual income in USD.'
                }
                required
              />
              <Input
                label="Existing credit cards"
                type="number"
                name="existingCardCount"
                min={0}
                step={1}
                value={existingCardCount}
                onChange={(e) => setExistingCardCount(e.target.value)}
                error={fieldErrors['employment.existingCardCount']}
                required
              />
            </div>
          </section>

          {/* Identity */}
          <section className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-sm font-semibold text-slate-900">
              Identity Verification
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Identity document type"
                name="identityType"
                value={identityType}
                onChange={(e) => setIdentityType(e.target.value as IdentityType)}
                required
              >
                <option value="PASSPORT">Passport</option>
                <option value="NATIONAL_ID">National ID</option>
                <option value="DRIVING_LICENSE">Driving License</option>
              </Select>
              <Input
                label="Document number"
                name="identityNumber"
                placeholder="X1234567"
                value={identityNumber}
                onChange={(e) => setIdentityNumber(e.target.value)}
                error={fieldErrors['identity.number']}
                hint="Remember this number — you will need it for first-time PIN setup."
                required
              />
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Protected & verified submission
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" onClick={() => navigate('/applications')}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting} size="lg">
                Submit Application
              </Button>
            </div>
          </div>
        </form>
      </Panel>
    </div>
  );
}
