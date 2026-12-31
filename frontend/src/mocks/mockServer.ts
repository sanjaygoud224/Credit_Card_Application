import type {
  AdminUserSummary,
  ApiErrorResponse,
  ApplicationDetail,
  ApplicationStatus,
  ApplicationSummary,
  AuditAction,
  CardCredentialsResponse,
  CardDetail,
  CardSummary,
  CardType,
  ChangePasswordRequest,
  ChangePinRequest,
  ChangePinResponse,
  CreateStaffUserRequest,
  DashboardSummary,
  FieldError,
  LoginRequest,
  LoginResponse,
  PageResponse,
  RegisterRequest,
  Role,
  StaffApplicationDetail,
  StaffApplicationSummary,
  StaffUserMutationResponse,
  SubmitApplicationRequest,
  SubmitApplicationResponse,
  UnlockCardRequest,
  UnlockCardResponse,
  UpdateStaffUserRequest,
  UserProfile,
} from '../types/api';
import { isAdult, isStrongPassword, isValidEmail, isValidPin } from '../utils/validation';
import { createInitialMockDb, type MockDbState, type MockUserRecord } from './seed';

const STORAGE_KEY = 'hdfc_mock_db_v2';

interface MockHttpResult {
  status: number;
  data: unknown;
  headers?: Record<string, string>;
}

function loadDb(): MockDbState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MockDbState;
      if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fall back to fresh seed
  }
  const db = createInitialMockDb();
  saveDb(db);
  return db;
}

function saveDb(db: MockDbState): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetMockDb(): void {
  const db = createInitialMockDb();
  saveDb(db);
}

function errorResult(
  status: number,
  code: string,
  message: string,
  path: string,
  fieldErrors?: FieldError[],
): MockHttpResult {
  const body: ApiErrorResponse = {
    timestamp: new Date().toISOString(),
    status,
    code,
    message,
    path,
    ...(fieldErrors && fieldErrors.length > 0 ? { fieldErrors } : {}),
  };
  return { status, data: body };
}

function maskCardNumber(cardNumber: string): string {
  return `**** **** **** ${cardNumber.slice(-4)}`;
}

function maskIdentityNumber(num: string): string {
  if (num.length <= 4) return '****';
  return `${'*'.repeat(Math.max(4, num.length - 4))}${num.slice(-4)}`;
}

function paginate<T>(items: T[], page: number, size: number): PageResponse<T> {
  const safeSize = Math.max(1, size);
  const safePage = Math.max(0, page);
  const totalElements = items.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / safeSize));
  const start = safePage * safeSize;
  return {
    content: items.slice(start, start + safeSize),
    page: safePage,
    size: safeSize,
    totalElements,
    totalPages,
  };
}

function randomDigits(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
}

function determineCardTier(score: number): { cardType: CardType; creditLimitUsd: number } | null {
  if (score >= 500) return { cardType: 'PLATINUM', creditLimitUsd: 40000 };
  if (score >= 300) return { cardType: 'GOLD', creditLimitUsd: 20000 };
  if (score >= 150) return { cardType: 'VISA', creditLimitUsd: 10000 };
  return null;
}

function evaluateScore(
  db: MockDbState,
  customerId: string,
  annualSalaryUsd: number,
  existingCardCount: number,
): number {
  if (db.scores[customerId] != null) {
    return db.scores[customerId];
  }
  let score: number;
  if (existingCardCount >= 2) {
    score = 300;
  } else if (annualSalaryUsd > 200000) {
    score = 500;
  } else if (annualSalaryUsd >= 50000) {
    score = 150;
  } else {
    score = 50;
  }
  db.scores[customerId] = score;
  return score;
}

function advanceScoringApplications(db: MockDbState): boolean {
  const now = Date.now();
  let mutated = false;

  for (const app of db.applications) {
    if (app.status !== 'SUBMITTED' && app.status !== 'SCORING') continue;
    const elapsedMs = now - app.submittedAtMs;

    if (elapsedMs >= 1000 && elapsedMs < 2500 && app.status === 'SUBMITTED') {
      app.status = 'SCORING';
      app.message = 'Your application is currently being scored.';
      mutated = true;
    } else if (elapsedMs >= 2500) {
      const score = evaluateScore(
        db,
        app.customerId,
        app.employment.annualSalaryUsd,
        app.employment.existingCardCount,
      );
      app.creditScore = score;
      const tier = determineCardTier(score);
      if (tier) {
        const cardId = `CARD-${db.counters.card++}`;
        const prefix = tier.cardType === 'PLATINUM' ? '5425' : tier.cardType === 'GOLD' ? '4539' : '4111';
        const cardNumber = `${prefix}${randomDigits(12)}`;
        const firstTimePin = randomDigits(4);
        db.cards.unshift({
          cardId,
          applicationId: app.applicationId,
          customerId: app.customerId,
          cardNumber,
          firstTimePin,
          currentPin: null,
          identityNumber: app.identityNumber,
          cardType: tier.cardType,
          creditLimitUsd: tier.creditLimitUsd,
          status: 'PIN_CHANGE_REQUIRED',
          credentialsViewed: false,
          failedPinAttempts: 0,
          issuedAt: new Date().toISOString(),
        });
        app.status = 'APPROVED';
        app.cardId = cardId;
        app.cardType = tier.cardType;
        app.creditLimitUsd = tier.creditLimitUsd;
        app.message = 'Your card is ready';
      } else {
        app.status = 'DOCUMENTS_REQUIRED';
        app.message = 'Additional income verification documents are required to proceed.';
      }
      mutated = true;
    }
  }

  return mutated;
}

function getCurrentUser(db: MockDbState): MockUserRecord | null {
  if (!db.currentUserId) return null;
  return db.users.find((u) => u.userId === db.currentUserId) ?? null;
}

function toUserProfile(user: MockUserRecord): UserProfile {
  return {
    userId: user.userId,
    customerId: user.customerId,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
}

function recordAudit(
  db: MockDbState,
  action: AuditAction,
  actorUserId: string,
  targetId: string,
  outcome: 'SUCCESS' | 'FAILURE',
): void {
  db.auditLogs.unshift({
    auditId: `AUD-${db.counters.audit++}`,
    action,
    actorUserId,
    targetId,
    outcome,
    timestamp: new Date().toISOString(),
  });
}

function parseUrl(rawUrl: string): { path: string; params: URLSearchParams } {
  const cleaned = rawUrl.replace(/^https?:\/\/[^/]+/, '');
  const [pathPart, queryPart = ''] = cleaned.split('?');
  return {
    path: pathPart.replace(/\/+$/, '') || '/',
    params: new URLSearchParams(queryPart),
  };
}

function parseBody<T>(raw: unknown): T {
  if (!raw) return {} as T;
  if (typeof raw === 'string') {
    return JSON.parse(raw) as T;
  }
  return raw as T;
}

export function handleMockRequest(
  methodRaw: string,
  urlRaw: string,
  bodyRaw: unknown,
  headersRaw: Record<string, string | undefined>,
): MockHttpResult {
  const method = methodRaw.toUpperCase();
  const { path, params } = parseUrl(urlRaw);
  const db = loadDb();

  if (advanceScoringApplications(db)) {
    saveDb(db);
  }

  // CSRF check for mutating requests (same contract as Spring Security backend)
  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    const headerToken =
      headersRaw['x-xsrf-token'] ??
      headersRaw['X-XSRF-TOKEN'] ??
      headersRaw['X-Xsrf-Token'];
    if (!headerToken || headerToken !== db.csrfToken) {
      return errorResult(403, 'CSRF_INVALID', 'Invalid or missing CSRF token.', path);
    }
  }

  /* ================= AUTH ================= */

  if (method === 'GET' && path === '/api/v1/auth/csrf') {
    return {
      status: 200,
      data: { headerName: 'X-XSRF-TOKEN', token: db.csrfToken },
    };
  }

  if (method === 'POST' && path === '/api/v1/auth/register') {
    const body = parseBody<RegisterRequest>(bodyRaw);
    const fieldErrors: FieldError[] = [];
    if (!body.firstName?.trim()) fieldErrors.push({ field: 'firstName', message: 'First name is required' });
    if (!body.lastName?.trim()) fieldErrors.push({ field: 'lastName', message: 'Last name is required' });
    if (!isValidEmail(body.email ?? '')) fieldErrors.push({ field: 'email', message: 'Enter a valid email address' });
    if (!isStrongPassword(body.password ?? '')) {
      fieldErrors.push({
        field: 'password',
        message: 'Use 8+ chars with uppercase, lowercase, digit, and symbol',
      });
    }
    if (body.password !== body.confirmPassword) {
      fieldErrors.push({ field: 'confirmPassword', message: 'Passwords do not match' });
    }
    if (fieldErrors.length > 0) {
      return errorResult(400, 'VALIDATION_FAILED', 'One or more fields are invalid', path, fieldErrors);
    }

    const email = body.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return errorResult(409, 'EMAIL_ALREADY_EXISTS', 'An account with this email already exists.', path);
    }

    const user: MockUserRecord = {
      userId: `USR-${db.counters.user++}`,
      customerId: `CUS-${db.counters.customer++}`,
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      email,
      password: body.password,
      role: 'CUSTOMER',
      enabled: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
    };
    db.users.push(user);
    saveDb(db);
    return { status: 201, data: toUserProfile(user) };
  }

  if (method === 'POST' && path === '/api/v1/auth/login') {
    const body = parseBody<LoginRequest>(bodyRaw);
    const email = (body.email ?? '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);

    if (!user) {
      return errorResult(401, 'INVALID_CREDENTIALS', 'Invalid email or password.', path);
    }
    if (!user.enabled) {
      return errorResult(403, 'ACCOUNT_DISABLED', 'Your account has been disabled by an administrator.', path);
    }
    if (user.lockedUntil && user.lockedUntil > Date.now()) {
      const mins = Math.ceil((user.lockedUntil - Date.now()) / 60_000);
      return errorResult(
        423,
        'ACCOUNT_LOCKED',
        `Account locked due to 5 failed attempts. Try again in ${mins} minute(s).`,
        path,
      );
    }
    if (user.password !== body.password) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockedUntil = Date.now() + 15 * 60_000;
        user.failedLoginAttempts = 0;
        saveDb(db);
        return errorResult(
          423,
          'ACCOUNT_LOCKED',
          'Account locked for 15 minutes after 5 failed login attempts.',
          path,
        );
      }
      saveDb(db);
      return errorResult(401, 'INVALID_CREDENTIALS', 'Invalid email or password.', path);
    }

    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    db.currentUserId = user.userId;
    db.hasRefreshToken = true;
    saveDb(db);

    const res: LoginResponse = {
      userId: user.userId,
      firstName: user.firstName,
      email: user.email,
      role: user.role,
      expiresInSeconds: 900,
    };
    return { status: 200, data: res };
  }

  if (method === 'POST' && path === '/api/v1/auth/refresh') {
    if (!db.hasRefreshToken || !db.currentUserId) {
      return errorResult(401, 'REFRESH_TOKEN_INVALID', 'Refresh session is invalid or expired.', path);
    }
    return { status: 200, data: { expiresInSeconds: 900 } };
  }

  if (method === 'POST' && path === '/api/v1/auth/logout') {
    db.currentUserId = null;
    db.hasRefreshToken = false;
    saveDb(db);
    return { status: 204, data: null };
  }

  const currentUser = getCurrentUser(db);

  if (method === 'GET' && path === '/api/v1/auth/me') {
    if (!currentUser) {
      return errorResult(401, 'UNAUTHORIZED', 'Authentication required.', path);
    }
    return { status: 200, data: toUserProfile(currentUser) };
  }

  if (method === 'PUT' && path === '/api/v1/auth/password') {
    if (!currentUser) {
      return errorResult(401, 'UNAUTHORIZED', 'Authentication required.', path);
    }
    const body = parseBody<ChangePasswordRequest>(bodyRaw);
    if (body.currentPassword !== currentUser.password) {
      return errorResult(400, 'CURRENT_PASSWORD_WRONG', 'Current password is incorrect.', path);
    }
    const fieldErrors: FieldError[] = [];
    if (!isStrongPassword(body.newPassword ?? '')) {
      fieldErrors.push({
        field: 'newPassword',
        message: 'Use 8+ chars with uppercase, lowercase, digit, and symbol',
      });
    }
    if (body.newPassword !== body.confirmPassword) {
      fieldErrors.push({ field: 'confirmPassword', message: 'Passwords do not match' });
    }
    if (fieldErrors.length > 0) {
      return errorResult(400, 'VALIDATION_FAILED', 'One or more fields are invalid', path, fieldErrors);
    }

    currentUser.password = body.newPassword;
    db.currentUserId = null;
    db.hasRefreshToken = false;
    saveDb(db);
    return { status: 204, data: null };
  }

  // All remaining routes require authentication
  if (!currentUser) {
    return errorResult(401, 'UNAUTHORIZED', 'Authentication required.', path);
  }

  /* ================= CUSTOMER APPLICATIONS ================= */

  if (method === 'POST' && path === '/api/v1/applications') {
    if (currentUser.role !== 'CUSTOMER' || !currentUser.customerId) {
      return errorResult(403, 'FORBIDDEN', 'Only customers can submit applications.', path);
    }
    const body = parseBody<SubmitApplicationRequest>(bodyRaw);
    const fieldErrors: FieldError[] = [];
    if (!isAdult(body.dateOfBirth)) {
      fieldErrors.push({ field: 'dateOfBirth', message: 'Applicant must be at least 18 years old' });
    }
    if (!body.mobile?.trim()) {
      fieldErrors.push({ field: 'mobile', message: 'Mobile number is required' });
    }
    if (!body.employment || body.employment.annualSalaryUsd <= 0) {
      fieldErrors.push({ field: 'employment.annualSalaryUsd', message: 'Annual salary must be greater than 0' });
    }
    if (!body.identity?.number?.trim()) {
      fieldErrors.push({ field: 'identity.number', message: 'Identity document number is required' });
    }
    if (fieldErrors.length > 0) {
      return errorResult(400, 'VALIDATION_FAILED', 'One or more fields are invalid', path, fieldErrors);
    }

    const hasPending = db.applications.some(
      (a) =>
        a.customerId === currentUser.customerId &&
        (a.status === 'SUBMITTED' || a.status === 'SCORING'),
    );
    if (hasPending) {
      return errorResult(
        409,
        'DUPLICATE_APPLICATION',
        'You already have an application currently being processed.',
        path,
      );
    }

    const nowMs = Date.now();
    const submittedAt = new Date(nowMs).toISOString();
    const applicationId = `APP-${db.counters.application++}`;

    db.applications.unshift({
      applicationId,
      customerId: currentUser.customerId,
      customerName: `${currentUser.firstName} ${currentUser.lastName}`,
      email: currentUser.email,
      dateOfBirth: body.dateOfBirth,
      mobile: body.mobile.trim(),
      employment: {
        type: body.employment.type,
        employerName: body.employment.employerName?.trim() || null,
        annualSalaryUsd: Number(body.employment.annualSalaryUsd),
        existingCardCount: Number(body.employment.existingCardCount ?? 0),
      },
      identityType: body.identity.type,
      identityNumber: body.identity.number.trim(),
      status: 'SUBMITTED',
      creditScore: null,
      cardId: null,
      cardType: null,
      creditLimitUsd: null,
      message: 'Application submitted. Credit scoring will begin shortly.',
      submittedAt,
      submittedAtMs: nowMs,
    });
    saveDb(db);

    const res: SubmitApplicationResponse = {
      applicationId,
      status: 'SUBMITTED',
      submittedAt,
    };
    return { status: 202, data: res };
  }

  if (method === 'GET' && path === '/api/v1/applications') {
    if (currentUser.role !== 'CUSTOMER' || !currentUser.customerId) {
      return errorResult(403, 'FORBIDDEN', 'Only customers can view their applications.', path);
    }
    const page = Number(params.get('page') ?? 0);
    const size = Number(params.get('size') ?? 20);
    const list: ApplicationSummary[] = db.applications
      .filter((a) => a.customerId === currentUser.customerId)
      .map((a) => ({
        applicationId: a.applicationId,
        status: a.status,
        submittedAt: a.submittedAt,
      }));
    return { status: 200, data: paginate(list, page, size) };
  }

  const appDetailMatch = path.match(/^\/api\/v1\/applications\/([^/]+)$/);
  if (method === 'GET' && appDetailMatch) {
    if (currentUser.role !== 'CUSTOMER' || !currentUser.customerId) {
      return errorResult(403, 'FORBIDDEN', 'Only customers can access this endpoint.', path);
    }
    const appId = decodeURIComponent(appDetailMatch[1]);
    const app = db.applications.find(
      (a) => a.applicationId === appId && a.customerId === currentUser.customerId,
    );
    if (!app) {
      return errorResult(404, 'APPLICATION_NOT_FOUND', `Application ${appId} was not found.`, path);
    }
    const res: ApplicationDetail = {
      applicationId: app.applicationId,
      status: app.status,
      creditScore: app.creditScore,
      cardId: app.cardId,
      cardType: app.cardType,
      creditLimitUsd: app.creditLimitUsd,
      message: app.message,
      submittedAt: app.submittedAt,
    };
    return { status: 200, data: res };
  }

  /* ================= CUSTOMER CARDS ================= */

  if (method === 'GET' && path === '/api/v1/cards') {
    if (currentUser.role !== 'CUSTOMER' || !currentUser.customerId) {
      return errorResult(403, 'FORBIDDEN', 'Only customers can view their cards.', path);
    }
    const list: CardSummary[] = db.cards
      .filter((c) => c.customerId === currentUser.customerId)
      .map((c) => ({
        cardId: c.cardId,
        maskedCardNumber: maskCardNumber(c.cardNumber),
        cardType: c.cardType,
        creditLimitUsd: c.creditLimitUsd,
        status: c.status,
      }));
    return { status: 200, data: list };
  }

  const cardCredsMatch = path.match(/^\/api\/v1\/cards\/credentials\/([^/]+)$/);
  if (method === 'POST' && cardCredsMatch) {
    if (currentUser.role !== 'CUSTOMER' || !currentUser.customerId) {
      return errorResult(403, 'FORBIDDEN', 'Only customers can reveal card credentials.', path);
    }
    const appId = decodeURIComponent(cardCredsMatch[1]);
    const card = db.cards.find(
      (c) => c.applicationId === appId && c.customerId === currentUser.customerId,
    );
    if (!card) {
      return errorResult(404, 'CARD_NOT_FOUND', `No issued card found for application ${appId}.`, path);
    }
    if (card.credentialsViewed) {
      return errorResult(
        409,
        'CREDENTIALS_ALREADY_VIEWED',
        'Card credentials can only be viewed once and have already been revealed.',
        path,
      );
    }
    card.credentialsViewed = true;
    saveDb(db);
    const res: CardCredentialsResponse = {
      cardId: card.cardId,
      cardNumber: card.cardNumber,
      firstTimePin: card.firstTimePin,
      cardType: card.cardType,
      creditLimitUsd: card.creditLimitUsd,
    };
    return {
      status: 200,
      data: res,
      headers: { 'Cache-Control': 'no-store' },
    };
  }

  const cardDetailMatch = path.match(/^\/api\/v1\/cards\/([^/]+)$/);
  if (method === 'GET' && cardDetailMatch) {
    if (currentUser.role !== 'CUSTOMER' || !currentUser.customerId) {
      return errorResult(403, 'FORBIDDEN', 'Only customers can view card details.', path);
    }
    const cardId = decodeURIComponent(cardDetailMatch[1]);
    const card = db.cards.find(
      (c) => c.cardId === cardId && c.customerId === currentUser.customerId,
    );
    if (!card) {
      return errorResult(404, 'CARD_NOT_FOUND', `Card ${cardId} was not found.`, path);
    }
    const res: CardDetail = {
      cardId: card.cardId,
      applicationId: card.applicationId,
      maskedCardNumber: maskCardNumber(card.cardNumber),
      cardType: card.cardType,
      creditLimitUsd: card.creditLimitUsd,
      status: card.status,
      issuedAt: card.issuedAt,
    };
    return { status: 200, data: res };
  }

  /* ================= CUSTOMER PIN ================= */

  if (method === 'POST' && path === '/api/v1/pin/change') {
    if (currentUser.role !== 'CUSTOMER' || !currentUser.customerId) {
      return errorResult(403, 'FORBIDDEN', 'Only customers can change their card PIN.', path);
    }
    const body = parseBody<ChangePinRequest>(bodyRaw);
    const fieldErrors: FieldError[] = [];
    if (!isValidPin(body.newPin ?? '')) {
      fieldErrors.push({ field: 'newPin', message: 'New PIN must be exactly 4 digits' });
    }
    if (body.newPin !== body.confirmPin) {
      fieldErrors.push({ field: 'confirmPin', message: 'PINs do not match' });
    }
    if (fieldErrors.length > 0) {
      return errorResult(400, 'VALIDATION_FAILED', 'One or more fields are invalid', path, fieldErrors);
    }

    const normalizedNumber = (body.cardNumber ?? '').replace(/\s+/g, '');
    const card = db.cards.find(
      (c) => c.cardNumber === normalizedNumber && c.customerId === currentUser.customerId,
    );
    if (!card) {
      return errorResult(401, 'INVALID_DETAILS', 'Card details could not be verified.', path);
    }
    if (card.status === 'ACTIVE') {
      return errorResult(409, 'PIN_ALREADY_CHANGED', 'The first-time PIN has already been changed.', path);
    }
    if (card.status === 'LOCKED') {
      return errorResult(
        423,
        'CARD_LOCKED',
        'This card is locked after 3 failed attempts. Please contact support or staff to unlock it.',
        path,
      );
    }

    const pinMatches = card.firstTimePin === body.firstTimePin?.trim();
    const idMatches = card.identityNumber.toLowerCase() === (body.identityNumber ?? '').trim().toLowerCase();
    if (!pinMatches || !idMatches) {
      card.failedPinAttempts += 1;
      recordAudit(db, 'PIN_CHANGE_FAILED', currentUser.userId, card.cardId, 'FAILURE');
      if (card.failedPinAttempts >= 3) {
        card.status = 'LOCKED';
        saveDb(db);
        return errorResult(
          423,
          'CARD_LOCKED',
          'Card locked after 3 failed verification attempts. Contact a credit officer to unlock.',
          path,
        );
      }
      const remaining = 3 - card.failedPinAttempts;
      saveDb(db);
      return errorResult(
        401,
        'INVALID_DETAILS',
        `Invalid card credentials. ${remaining} attempt(s) remaining before card lock.`,
        path,
      );
    }

    card.currentPin = body.newPin;
    card.status = 'ACTIVE';
    card.failedPinAttempts = 0;
    recordAudit(db, 'PIN_CHANGED', currentUser.userId, card.cardId, 'SUCCESS');
    saveDb(db);

    const res: ChangePinResponse = {
      message: 'PIN changed successfully',
      cardStatus: 'ACTIVE',
    };
    return { status: 200, data: res };
  }

  /* ================= STAFF ================= */

  if (method === 'GET' && path === '/api/v1/staff/applications') {
    if (currentUser.role !== 'CREDIT_OFFICER' && currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Staff access required.', path);
    }
    const statusFilter = params.get('status') as ApplicationStatus | null;
    const page = Number(params.get('page') ?? 0);
    const size = Number(params.get('size') ?? 20);
    const filtered = db.applications
      .filter((a) => (!statusFilter ? true : a.status === statusFilter))
      .map<StaffApplicationSummary>((a) => ({
        applicationId: a.applicationId,
        customerName: a.customerName,
        status: a.status,
        creditScore: a.creditScore,
        submittedAt: a.submittedAt,
      }));
    return { status: 200, data: paginate(filtered, page, size) };
  }

  const staffAppDetailMatch = path.match(/^\/api\/v1\/staff\/applications\/([^/]+)$/);
  if (method === 'GET' && staffAppDetailMatch) {
    if (currentUser.role !== 'CREDIT_OFFICER' && currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Staff access required.', path);
    }
    const appId = decodeURIComponent(staffAppDetailMatch[1]);
    const app = db.applications.find((a) => a.applicationId === appId);
    if (!app) {
      return errorResult(404, 'APPLICATION_NOT_FOUND', `Application ${appId} was not found.`, path);
    }
    const res: StaffApplicationDetail = {
      applicationId: app.applicationId,
      customerId: app.customerId,
      customerName: app.customerName,
      email: app.email,
      dateOfBirth: app.dateOfBirth,
      employment: app.employment,
      identity: {
        type: app.identityType,
        maskedNumber: maskIdentityNumber(app.identityNumber),
      },
      status: app.status,
      creditScore: app.creditScore,
      cardId: app.cardId,
      submittedAt: app.submittedAt,
    };
    return { status: 200, data: res };
  }

  const unlockCardMatch = path.match(/^\/api\/v1\/staff\/cards\/([^/]+)\/unlock$/);
  if (method === 'POST' && unlockCardMatch) {
    if (currentUser.role !== 'CREDIT_OFFICER' && currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Staff access required.', path);
    }
    const cardId = decodeURIComponent(unlockCardMatch[1]);
    const body = parseBody<UnlockCardRequest>(bodyRaw);
    if (!body.reason?.trim()) {
      return errorResult(400, 'VALIDATION_FAILED', 'Unlock reason is required.', path, [
        { field: 'reason', message: 'Provide a reason for unlocking the card' },
      ]);
    }
    const card = db.cards.find((c) => c.cardId === cardId);
    if (!card) {
      return errorResult(404, 'CARD_NOT_FOUND', `Card ${cardId} was not found.`, path);
    }
    if (card.status !== 'LOCKED') {
      return errorResult(409, 'CARD_NOT_LOCKED', `Card ${cardId} is not currently locked.`, path);
    }
    card.status = 'PIN_CHANGE_REQUIRED';
    card.failedPinAttempts = 0;
    recordAudit(db, 'CARD_UNLOCKED', currentUser.userId, card.cardId, 'SUCCESS');
    saveDb(db);
    const res: UnlockCardResponse = {
      cardId: card.cardId,
      status: card.status,
    };
    return { status: 200, data: res };
  }

  /* ================= ADMIN ================= */

  if (method === 'GET' && path === '/api/v1/admin/users') {
    if (currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Admin access required.', path);
    }
    const roleFilter = params.get('role') as Role | null;
    const page = Number(params.get('page') ?? 0);
    const size = Number(params.get('size') ?? 20);
    const filtered = db.users
      .filter((u) => (!roleFilter ? true : u.role === roleFilter))
      .map<AdminUserSummary>((u) => ({
        userId: u.userId,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        role: u.role,
        enabled: u.enabled,
      }));
    return { status: 200, data: paginate(filtered, page, size) };
  }

  if (method === 'POST' && path === '/api/v1/admin/users') {
    if (currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Admin access required.', path);
    }
    const body = parseBody<CreateStaffUserRequest>(bodyRaw);
    const fieldErrors: FieldError[] = [];
    if (!body.firstName?.trim()) fieldErrors.push({ field: 'firstName', message: 'First name is required' });
    if (!body.lastName?.trim()) fieldErrors.push({ field: 'lastName', message: 'Last name is required' });
    if (!isValidEmail(body.email ?? '')) fieldErrors.push({ field: 'email', message: 'Enter a valid email address' });
    if (!isStrongPassword(body.temporaryPassword ?? '')) {
      fieldErrors.push({
        field: 'temporaryPassword',
        message: 'Use 8+ chars with uppercase, lowercase, digit, and symbol',
      });
    }
    if (body.role !== 'CREDIT_OFFICER' && body.role !== 'ADMIN') {
      fieldErrors.push({ field: 'role', message: 'Role must be CREDIT_OFFICER or ADMIN' });
    }
    if (fieldErrors.length > 0) {
      return errorResult(400, 'VALIDATION_FAILED', 'One or more fields are invalid', path, fieldErrors);
    }
    const email = body.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return errorResult(409, 'EMAIL_ALREADY_EXISTS', 'A user with this email already exists.', path);
    }
    const newUser: MockUserRecord = {
      userId: `USR-${db.counters.user++}`,
      customerId: null,
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      email,
      password: body.temporaryPassword,
      role: body.role,
      enabled: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
    };
    db.users.push(newUser);
    saveDb(db);
    const res: StaffUserMutationResponse = {
      userId: newUser.userId,
      email: newUser.email,
      role: newUser.role,
      enabled: newUser.enabled,
    };
    return { status: 201, data: res };
  }

  const updateUserMatch = path.match(/^\/api\/v1\/admin\/users\/([^/]+)$/);
  if (method === 'PATCH' && updateUserMatch) {
    if (currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Admin access required.', path);
    }
    const userId = decodeURIComponent(updateUserMatch[1]);
    if (userId === currentUser.userId) {
      return errorResult(409, 'CANNOT_MODIFY_SELF', 'You cannot modify your own admin account.', path);
    }
    const user = db.users.find((u) => u.userId === userId);
    if (!user) {
      return errorResult(404, 'USER_NOT_FOUND', `User ${userId} was not found.`, path);
    }
    const body = parseBody<UpdateStaffUserRequest>(bodyRaw);
    if (user.role === 'CUSTOMER' && body.role !== ('CUSTOMER' as string)) {
      return errorResult(
        422,
        'ROLE_CHANGE_NOT_ALLOWED',
        'Customer accounts cannot be promoted to staff roles.',
        path,
      );
    }
    if (body.role === 'CREDIT_OFFICER' || body.role === 'ADMIN') {
      user.role = body.role;
    }
    if (typeof body.enabled === 'boolean') {
      user.enabled = body.enabled;
    }
    saveDb(db);
    const res: StaffUserMutationResponse = {
      userId: user.userId,
      email: user.email,
      role: user.role,
      enabled: user.enabled,
    };
    return { status: 200, data: res };
  }

  if (method === 'GET' && path === '/api/v1/admin/audit-logs') {
    if (currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Admin access required.', path);
    }
    const actionFilter = params.get('action') as AuditAction | null;
    const page = Number(params.get('page') ?? 0);
    const size = Number(params.get('size') ?? 20);
    const filtered = db.auditLogs.filter((entry) =>
      !actionFilter ? true : entry.action === actionFilter,
    );
    return { status: 200, data: paginate(filtered, page, size) };
  }

  if (method === 'GET' && path === '/api/v1/admin/dashboard') {
    if (currentUser.role !== 'ADMIN') {
      return errorResult(403, 'FORBIDDEN', 'Admin access required.', path);
    }
    const res: DashboardSummary = {
      totalApplications: db.applications.length,
      approved: db.applications.filter((a) => a.status === 'APPROVED').length,
      documentsRequired: db.applications.filter((a) => a.status === 'DOCUMENTS_REQUIRED').length,
      inProgress: db.applications.filter(
        (a) => a.status === 'SUBMITTED' || a.status === 'SCORING',
      ).length,
      rejected: db.applications.filter((a) => a.status === 'REJECTED').length,
    };
    return { status: 200, data: res };
  }

  return errorResult(404, 'NOT_FOUND', `No mock route matches ${method} ${path}`, path);
}
