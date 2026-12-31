# Credit Card Application — Vamshi ownership plan

Vamshi owns all repository work for this implementation. Sharan may review or
contribute only when Vamshi explicitly delegates a task. All pull requests use
`develop` as their base and are opened by Vamshi.

## Pull-request sequence

| PR | Owner | Branch | Scope | Commit message | Depends on |
|---:|---|---|---|---|---|
| 1 | Vamshi | `chore/backend-setup` | Spring Boot setup, properties, security baseline, exceptions, service stubs | `chore: set up backend` | — |
| 2 | Vamshi | `feature/customer-entities` | User, Customer, Application entities and repositories | `feat: add customer entities` | 1 |
| 3 | Vamshi | `feature/card-entities` | CreditScore, Card, AuditLog entities and repositories | `feat: add card entities` | 2 |
| 4 | Vamshi | `feature/application-api` | Application APIs 8–10 and application service | `feat: add application APIs` | 2, 3 |
| 5 | Vamshi | `feature/credit-score` | Score rules and APIs 23–24 | `feat: add credit scoring` | 3 |
| 6 | Vamshi | `feature/card-api` | Card APIs 11–13 and 25 | `feat: add card issue and reveal` | 5 |
| 7 | Vamshi | `feature/pin-api` | PIN APIs 14, 26–27 and audit writes | `feat: add PIN change` | 6 |
| 8 | Vamshi | `feature/auth-api` | Auth APIs 1–7, JWT cookies, CSRF, and role rules | `feat: add authentication` | 4 |
| 9 | Vamshi | `feature/staff-user-api` | Staff/application APIs 15–16 and admin user APIs 18–20 | `feat: add staff and user APIs` | 8 |
| 10 | Vamshi | `feature/admin-audit` | Staff unlock API 17, audit logs API 21, dashboard API 22 | `feat: add admin and audit APIs` | 7, 8 |
| 11 | Vamshi | `chore/docker` | Dockerfile, Compose, and environment example | `chore: add docker setup` | 1 |

## Backend ownership by layer

- **Controllers:** Auth, AdminUser, Application, StaffApplication, Card, Pin,
  StaffCard, AuditLog, Dashboard, and Internal.
- **Services:** AuthService, TokenService, UserService, ApplicationService,
  CreditScoreService, CardService, PinService, AuditService, and
  DashboardService.
- **Repositories:** User, RefreshToken, Customer, Application, CreditScore,
  Card, and AuditLog.
- **Entities:** BaseEntity, User, RefreshToken, Customer, Application,
  CreditScore, Card, AuditLog, Role, ApplicationStatus, CardType, and CardStatus.
- **DTOs:** Every request and response DTO, including shared PageResponse and
  ErrorResponse.
- **Security/configuration:** SecurityConfig, JwtService, JwtCookieFilter,
  CurrentUser, OpenApiConfig, and CorsConfig.
- **Utilities and support:** CardNumberGenerator, PinGenerator,
  CryptoConverter, AdminSeeder, exception handling, and all backend tests.

## Collaboration rules

1. Work only on the branch assigned in the table.
2. Commit each completed feature using the exact commit message shown above.
3. Push the branch and open a PR against `develop`.
4. Keep frontend files out of backend PRs.
5. Merge only after Vamshi’s review and a passing backend test run.
