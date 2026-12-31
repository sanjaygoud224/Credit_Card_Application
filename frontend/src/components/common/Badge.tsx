import type { ApplicationStatus, AuditOutcome, CardStatus, Role } from '../../types/api';
import {
  getApplicationStatusLabel,
  getCardStatusLabel,
  getRoleLabel,
} from '../../utils/format';

type BadgeTone = 'slate' | 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo';

const TONE_CLASSES: Record<BadgeTone, string> = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  slate: 'bg-slate-500',
  blue: 'bg-blue-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  indigo: 'bg-indigo-500',
};

export function Badge({
  children,
  tone = 'slate',
  dot = false,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />}
      {children}
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const toneMap: Record<ApplicationStatus, BadgeTone> = {
    SUBMITTED: 'blue',
    SCORING: 'indigo',
    APPROVED: 'emerald',
    DOCUMENTS_REQUIRED: 'amber',
    REJECTED: 'rose',
  };
  return (
    <Badge tone={toneMap[status]} dot>
      {getApplicationStatusLabel(status)}
    </Badge>
  );
}

export function CardStatusBadge({ status }: { status: CardStatus }) {
  const toneMap: Record<CardStatus, BadgeTone> = {
    PIN_CHANGE_REQUIRED: 'amber',
    ACTIVE: 'emerald',
    LOCKED: 'rose',
  };
  return (
    <Badge tone={toneMap[status]} dot>
      {getCardStatusLabel(status)}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const toneMap: Record<Role, BadgeTone> = {
    ADMIN: 'indigo',
    CREDIT_OFFICER: 'blue',
    CUSTOMER: 'slate',
  };
  return <Badge tone={toneMap[role]}>{getRoleLabel(role)}</Badge>;
}

export function OutcomeBadge({ outcome }: { outcome: AuditOutcome }) {
  return (
    <Badge tone={outcome === 'SUCCESS' ? 'emerald' : 'rose'} dot>
      {outcome === 'SUCCESS' ? 'Success' : 'Failure'}
    </Badge>
  );
}
