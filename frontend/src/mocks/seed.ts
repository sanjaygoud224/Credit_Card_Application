import type {
  AuditLogEntry,
  CardStatus,
  CardType,
  EmploymentDetails,
  IdentityType,
  Role,
  ApplicationStatus,
} from '../types/api';

export interface MockUserRecord {
  userId: string;
  customerId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
  enabled: boolean;
  failedLoginAttempts: number;
  lockedUntil: number | null;
}

export interface MockApplicationRecord {
  applicationId: string;
  customerId: string;
  customerName: string;
  email: string;
  dateOfBirth: string;
  mobile: string;
  employment: EmploymentDetails;
  identityType: IdentityType;
  identityNumber: string;
  status: ApplicationStatus;
  creditScore: number | null;
  cardId: string | null;
  cardType: CardType | null;
  creditLimitUsd: number | null;
  message: string | null;
  submittedAt: string;
  submittedAtMs: number;
}

export interface MockCardRecord {
  cardId: string;
  applicationId: string;
  customerId: string;
  cardNumber: string;
  firstTimePin: string;
  currentPin: string | null;
  identityNumber: string;
  cardType: CardType;
  creditLimitUsd: number;
  status: CardStatus;
  credentialsViewed: boolean;
  failedPinAttempts: number;
  issuedAt: string;
}

export interface MockDbState {
  users: MockUserRecord[];
  applications: MockApplicationRecord[];
  cards: MockCardRecord[];
  auditLogs: AuditLogEntry[];
  scores: Record<string, number>;
  currentUserId: string | null;
  hasRefreshToken: boolean;
  csrfToken: string;
  counters: {
    user: number;
    customer: number;
    application: number;
    card: number;
    audit: number;
  };
}

export function createInitialMockDb(): MockDbState {
  const now = Date.now();
  const isoAgo = (minutes: number) => new Date(now - minutes * 60_000).toISOString();

  return {
    users: [
      {
        userId: 'USR-501',
        customerId: 'CUS-501',
        firstName: 'Asha',
        lastName: 'Rao',
        email: 'asha@example.com',
        password: 'Str0ng@Pass',
        role: 'CUSTOMER',
        enabled: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      {
        userId: 'USR-502',
        customerId: 'CUS-502',
        firstName: 'Ravi',
        lastName: 'Kumar',
        email: 'ravi@example.com',
        password: 'Str0ng@Pass',
        role: 'CUSTOMER',
        enabled: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      {
        userId: 'USR-503',
        customerId: 'CUS-503',
        firstName: 'Priya',
        lastName: 'Menon',
        email: 'priya@example.com',
        password: 'Str0ng@Pass',
        role: 'CUSTOMER',
        enabled: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      {
        userId: 'USR-504',
        customerId: 'CUS-504',
        firstName: 'Vikram',
        lastName: 'Nair',
        email: 'vikram@example.com',
        password: 'Str0ng@Pass',
        role: 'CUSTOMER',
        enabled: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      {
        userId: 'USR-505',
        customerId: 'CUS-505',
        firstName: 'Sneha',
        lastName: 'Reddy',
        email: 'sneha@example.com',
        password: 'Str0ng@Pass',
        role: 'CUSTOMER',
        enabled: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      {
        userId: 'USR-2',
        customerId: null,
        firstName: 'Meena',
        lastName: 'Shah',
        email: 'meena@bank.example',
        password: 'Temp@1234',
        role: 'CREDIT_OFFICER',
        enabled: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      {
        userId: 'USR-3',
        customerId: null,
        firstName: 'Karan',
        lastName: 'Verma',
        email: 'karan@bank.example',
        password: 'Temp@1234',
        role: 'CREDIT_OFFICER',
        enabled: false,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      {
        userId: 'USR-1',
        customerId: null,
        firstName: 'Arjun',
        lastName: 'Patel',
        email: 'admin@bank.example',
        password: 'Admin@1234',
        role: 'ADMIN',
        enabled: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    ],
    applications: [
      {
        applicationId: 'APP-1001',
        customerId: 'CUS-501',
        customerName: 'Asha Rao',
        email: 'asha@example.com',
        dateOfBirth: '1995-04-12',
        mobile: '+919000000001',
        employment: {
          type: 'SALARIED',
          employerName: 'Infosys Technologies',
          annualSalaryUsd: 90000,
          existingCardCount: 0,
        },
        identityType: 'PASSPORT',
        identityNumber: 'X1234567',
        status: 'APPROVED',
        creditScore: 150,
        cardId: 'CARD-9001',
        cardType: 'VISA',
        creditLimitUsd: 10000,
        message: 'Your card is ready',
        submittedAt: isoAgo(180),
        submittedAtMs: now - 180 * 60_000,
      },
      {
        applicationId: 'APP-1002',
        customerId: 'CUS-502',
        customerName: 'Ravi Kumar',
        email: 'ravi@example.com',
        dateOfBirth: '1998-08-20',
        mobile: '+919000000002',
        employment: {
          type: 'SELF_EMPLOYED',
          employerName: null,
          annualSalaryUsd: 30000,
          existingCardCount: 0,
        },
        identityType: 'NATIONAL_ID',
        identityNumber: 'IND987654321',
        status: 'DOCUMENTS_REQUIRED',
        creditScore: 50,
        cardId: null,
        cardType: null,
        creditLimitUsd: null,
        message: 'Additional income verification documents are required to proceed.',
        submittedAt: isoAgo(120),
        submittedAtMs: now - 120 * 60_000,
      },
      {
        applicationId: 'APP-1003',
        customerId: 'CUS-503',
        customerName: 'Priya Menon',
        email: 'priya@example.com',
        dateOfBirth: '1990-01-15',
        mobile: '+919000000003',
        employment: {
          type: 'SALARIED',
          employerName: 'Global Systems Inc',
          annualSalaryUsd: 240000,
          existingCardCount: 2,
        },
        identityType: 'PASSPORT',
        identityNumber: 'P5566778',
        status: 'APPROVED',
        creditScore: 500,
        cardId: 'CARD-9002',
        cardType: 'PLATINUM',
        creditLimitUsd: 40000,
        message: 'Your Platinum card is active.',
        submittedAt: isoAgo(1440),
        submittedAtMs: now - 1440 * 60_000,
      },
      {
        applicationId: 'APP-1004',
        customerId: 'CUS-503',
        customerName: 'Priya Menon',
        email: 'priya@example.com',
        dateOfBirth: '1990-01-15',
        mobile: '+919000000003',
        employment: {
          type: 'SALARIED',
          employerName: 'Global Systems Inc',
          annualSalaryUsd: 160000,
          existingCardCount: 3,
        },
        identityType: 'DRIVING_LICENSE',
        identityNumber: 'DL445566',
        status: 'APPROVED',
        creditScore: 300,
        cardId: 'CARD-9003',
        cardType: 'GOLD',
        creditLimitUsd: 20000,
        message: 'Card temporarily locked after 3 failed PIN attempts.',
        submittedAt: isoAgo(600),
        submittedAtMs: now - 600 * 60_000,
      },
      {
        applicationId: 'APP-1005',
        customerId: 'CUS-504',
        customerName: 'Vikram Nair',
        email: 'vikram@example.com',
        dateOfBirth: '1992-11-04',
        mobile: '+919000000004',
        employment: {
          type: 'SALARIED',
          employerName: 'Tata Consultancy',
          annualSalaryUsd: 145000,
          existingCardCount: 2,
        },
        identityType: 'PASSPORT',
        identityNumber: 'V7788990',
        status: 'APPROVED',
        creditScore: 320,
        cardId: 'CARD-9004',
        cardType: 'GOLD',
        creditLimitUsd: 20000,
        message: 'Your Gold card is active.',
        submittedAt: isoAgo(2100),
        submittedAtMs: now - 2100 * 60_000,
      },
      {
        applicationId: 'APP-1006',
        customerId: 'CUS-505',
        customerName: 'Sneha Reddy',
        email: 'sneha@example.com',
        dateOfBirth: '1997-06-28',
        mobile: '+919000000005',
        employment: {
          type: 'SELF_EMPLOYED',
          employerName: 'Reddy Design Studio',
          annualSalaryUsd: 42000,
          existingCardCount: 0,
        },
        identityType: 'NATIONAL_ID',
        identityNumber: 'IND112233445',
        status: 'DOCUMENTS_REQUIRED',
        creditScore: 50,
        cardId: null,
        cardType: null,
        creditLimitUsd: null,
        message: 'Please share recent bank statements for final review.',
        submittedAt: isoAgo(320),
        submittedAtMs: now - 320 * 60_000,
      },
      {
        applicationId: 'APP-1007',
        customerId: 'CUS-501',
        customerName: 'Asha Rao',
        email: 'asha@example.com',
        dateOfBirth: '1995-04-12',
        mobile: '+919000000001',
        employment: {
          type: 'SALARIED',
          employerName: 'Infosys Technologies',
          annualSalaryUsd: 215000,
          existingCardCount: 1,
        },
        identityType: 'PASSPORT',
        identityNumber: 'X1234567',
        status: 'APPROVED',
        creditScore: 500,
        cardId: 'CARD-9005',
        cardType: 'PLATINUM',
        creditLimitUsd: 40000,
        message: 'Your Platinum card is active.',
        submittedAt: isoAgo(2800),
        submittedAtMs: now - 2800 * 60_000,
      },
    ],
    cards: [
      {
        cardId: 'CARD-9001',
        applicationId: 'APP-1001',
        customerId: 'CUS-501',
        cardNumber: '4111111111111111',
        firstTimePin: '4827',
        currentPin: null,
        identityNumber: 'X1234567',
        cardType: 'VISA',
        creditLimitUsd: 10000,
        status: 'PIN_CHANGE_REQUIRED',
        credentialsViewed: false,
        failedPinAttempts: 0,
        issuedAt: isoAgo(175),
      },
      {
        cardId: 'CARD-9005',
        applicationId: 'APP-1007',
        customerId: 'CUS-501',
        cardNumber: '5425882100497712',
        firstTimePin: '3319',
        currentPin: '5021',
        identityNumber: 'X1234567',
        cardType: 'PLATINUM',
        creditLimitUsd: 40000,
        status: 'ACTIVE',
        credentialsViewed: true,
        failedPinAttempts: 0,
        issuedAt: isoAgo(2790),
      },
      {
        cardId: 'CARD-9002',
        applicationId: 'APP-1003',
        customerId: 'CUS-503',
        cardNumber: '5425233430109903',
        firstTimePin: '2941',
        currentPin: '8812',
        identityNumber: 'P5566778',
        cardType: 'PLATINUM',
        creditLimitUsd: 40000,
        status: 'ACTIVE',
        credentialsViewed: true,
        failedPinAttempts: 0,
        issuedAt: isoAgo(1430),
      },
      {
        cardId: 'CARD-9003',
        applicationId: 'APP-1004',
        customerId: 'CUS-503',
        cardNumber: '4539148803436467',
        firstTimePin: '6104',
        currentPin: null,
        identityNumber: 'DL445566',
        cardType: 'GOLD',
        creditLimitUsd: 20000,
        status: 'LOCKED',
        credentialsViewed: true,
        failedPinAttempts: 3,
        issuedAt: isoAgo(595),
      },
      {
        cardId: 'CARD-9004',
        applicationId: 'APP-1005',
        customerId: 'CUS-504',
        cardNumber: '4539660211843391',
        firstTimePin: '9042',
        currentPin: '4428',
        identityNumber: 'V7788990',
        cardType: 'GOLD',
        creditLimitUsd: 20000,
        status: 'ACTIVE',
        credentialsViewed: true,
        failedPinAttempts: 0,
        issuedAt: isoAgo(2090),
      },
    ],
    auditLogs: [
      {
        auditId: 'AUD-8',
        action: 'PIN_CHANGED',
        actorUserId: 'USR-501',
        targetId: 'CARD-9005',
        outcome: 'SUCCESS',
        timestamp: isoAgo(2750),
      },
      {
        auditId: 'AUD-7',
        action: 'CARD_UNLOCKED',
        actorUserId: 'USR-2',
        targetId: 'CARD-9004',
        outcome: 'SUCCESS',
        timestamp: isoAgo(1900),
      },
      {
        auditId: 'AUD-6',
        action: 'PIN_CHANGED',
        actorUserId: 'USR-504',
        targetId: 'CARD-9004',
        outcome: 'SUCCESS',
        timestamp: isoAgo(1880),
      },
      {
        auditId: 'AUD-5',
        action: 'PIN_CHANGED',
        actorUserId: 'USR-503',
        targetId: 'CARD-9002',
        outcome: 'SUCCESS',
        timestamp: isoAgo(1400),
      },
      {
        auditId: 'AUD-4',
        action: 'PIN_CHANGE_FAILED',
        actorUserId: 'USR-503',
        targetId: 'CARD-9003',
        outcome: 'FAILURE',
        timestamp: isoAgo(575),
      },
      {
        auditId: 'AUD-3',
        action: 'PIN_CHANGE_FAILED',
        actorUserId: 'USR-503',
        targetId: 'CARD-9003',
        outcome: 'FAILURE',
        timestamp: isoAgo(578),
      },
      {
        auditId: 'AUD-2',
        action: 'PIN_CHANGE_FAILED',
        actorUserId: 'USR-503',
        targetId: 'CARD-9003',
        outcome: 'FAILURE',
        timestamp: isoAgo(580),
      },
      {
        auditId: 'AUD-1',
        action: 'PIN_CHANGE_FAILED',
        actorUserId: 'USR-504',
        targetId: 'CARD-9004',
        outcome: 'FAILURE',
        timestamp: isoAgo(1920),
      },
    ],
    scores: {
      'CUS-501': 150,
      'CUS-502': 50,
      'CUS-503': 500,
      'CUS-504': 320,
      'CUS-505': 50,
    },
    currentUserId: null,
    hasRefreshToken: false,
    csrfToken: 'xsrf-' + Math.random().toString(36).slice(2, 12),
    counters: {
      user: 506,
      customer: 506,
      application: 1008,
      card: 9006,
      audit: 9,
    },
  };
}
