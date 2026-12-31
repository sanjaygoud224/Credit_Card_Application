export type Role = 'CUSTOMER' | 'CREDIT_OFFICER' | 'ADMIN';

export type StaffRole = 'CREDIT_OFFICER' | 'ADMIN';

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'SCORING'
  | 'APPROVED'
  | 'DOCUMENTS_REQUIRED'
  | 'REJECTED';

export type CardStatus = 'PIN_CHANGE_REQUIRED' | 'ACTIVE' | 'LOCKED';

export type CardType = 'VISA' | 'GOLD' | 'PLATINUM';

export type EmploymentType = 'SALARIED' | 'SELF_EMPLOYED';

export type IdentityType = 'PASSPORT' | 'NATIONAL_ID' | 'DRIVING_LICENSE';

export type AuditAction = 'PIN_CHANGED' | 'PIN_CHANGE_FAILED' | 'CARD_UNLOCKED';

export type AuditOutcome = 'SUCCESS' | 'FAILURE';

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  code: string;
  message: string;
  path: string;
  fieldErrors?: FieldError[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/* ---------- Auth ---------- */

export interface CsrfResponse {
  headerName: string;
  token: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface UserProfile {
  userId: string;
  customerId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  firstName: string;
  email: string;
  role: Role;
  expiresInSeconds: number;
}

export interface RefreshResponse {
  expiresInSeconds: number;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/* ---------- Applications ---------- */

export interface EmploymentDetails {
  type: EmploymentType;
  employerName?: string | null;
  annualSalaryUsd: number;
  existingCardCount: number;
}

export interface IdentityDetailsRequest {
  type: IdentityType;
  number: string;
}

export interface MaskedIdentityDetails {
  type: IdentityType;
  maskedNumber: string;
}

export interface SubmitApplicationRequest {
  dateOfBirth: string; // YYYY-MM-DD
  mobile: string;
  employment: EmploymentDetails;
  identity: IdentityDetailsRequest;
}

export interface SubmitApplicationResponse {
  applicationId: string;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface ApplicationSummary {
  applicationId: string;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface ApplicationDetail {
  applicationId: string;
  status: ApplicationStatus;
  creditScore: number | null;
  cardId: string | null;
  cardType: CardType | null;
  creditLimitUsd: number | null;
  message: string | null;
  submittedAt: string;
}

/* ---------- Cards ---------- */

export interface CardSummary {
  cardId: string;
  maskedCardNumber: string;
  cardType: CardType;
  creditLimitUsd: number;
  status: CardStatus;
}

export interface CardDetail {
  cardId: string;
  applicationId: string;
  maskedCardNumber: string;
  cardType: CardType;
  creditLimitUsd: number;
  status: CardStatus;
  issuedAt: string;
}

export interface CardCredentialsResponse {
  cardId: string;
  cardNumber: string;
  firstTimePin: string;
  cardType: CardType;
  creditLimitUsd: number;
}

/* ---------- PIN ---------- */

export interface ChangePinRequest {
  cardNumber: string;
  firstTimePin: string;
  identityNumber: string;
  newPin: string;
  confirmPin: string;
}

export interface ChangePinResponse {
  message: string;
  cardStatus: CardStatus;
}

/* ---------- Staff ---------- */

export interface StaffApplicationSummary {
  applicationId: string;
  customerName: string;
  status: ApplicationStatus;
  creditScore: number | null;
  submittedAt: string;
}

export interface StaffApplicationDetail {
  applicationId: string;
  customerId: string;
  customerName: string;
  email: string;
  dateOfBirth: string;
  employment: EmploymentDetails;
  identity: MaskedIdentityDetails;
  status: ApplicationStatus;
  creditScore: number | null;
  cardId: string | null;
  submittedAt: string;
}

export interface UnlockCardRequest {
  reason: string;
}

export interface UnlockCardResponse {
  cardId: string;
  status: CardStatus;
}

/* ---------- Admin ---------- */

export interface AdminUserSummary {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  enabled: boolean;
}

export interface CreateStaffUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  temporaryPassword: string;
  role: StaffRole;
}

export interface StaffUserMutationResponse {
  userId: string;
  email: string;
  role: Role;
  enabled: boolean;
}

export interface UpdateStaffUserRequest {
  role: StaffRole;
  enabled: boolean;
}

export interface AuditLogEntry {
  auditId: string;
  action: AuditAction;
  actorUserId: string;
  targetId: string;
  outcome: AuditOutcome;
  timestamp: string;
}

export interface DashboardSummary {
  totalApplications: number;
  approved: number;
  documentsRequired: number;
  inProgress: number;
  rejected: number;
}
