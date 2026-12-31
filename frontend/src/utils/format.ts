import type { ApplicationStatus, CardStatus, Role } from '../types/api';

export function formatCurrencyUsd(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date);
}

export function formatCardNumberGroups(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function getHomePathForRole(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'CREDIT_OFFICER':
      return '/staff/applications';
    case 'CUSTOMER':
    default:
      return '/dashboard';
  }
}

export function getRoleLabel(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return 'Admin';
    case 'CREDIT_OFFICER':
      return 'Credit Officer';
    case 'CUSTOMER':
    default:
      return 'Customer';
  }
}

export function getApplicationStatusLabel(status: ApplicationStatus): string {
  switch (status) {
    case 'SUBMITTED':
      return 'Submitted';
    case 'SCORING':
      return 'Scoring';
    case 'APPROVED':
      return 'Approved';
    case 'DOCUMENTS_REQUIRED':
      return 'Documents Required';
    case 'REJECTED':
      return 'Rejected';
  }
}

export function getCardStatusLabel(status: CardStatus): string {
  switch (status) {
    case 'PIN_CHANGE_REQUIRED':
      return 'PIN Change Required';
    case 'ACTIVE':
      return 'Active';
    case 'LOCKED':
      return 'Locked';
  }
}
