# Credit Card Application

Spring Boot, MySQL and React (TypeScript). This is a folder skeleton: code and Docker files are still to be written.

## API flow

### 1. Signup and login
`GET /auth/csrf` → `POST /auth/register` → `POST /auth/login` (cookies set) → `GET /auth/me`

### 2. Apply for a card
`POST /applications` → scoring → poll `GET /applications/{applicationId}`
- Score 150 or more: card issued, status APPROVED.
- Score below 150: status DOCUMENTS_REQUIRED.

### 3. First-time card use
`POST /cards/credentials/{applicationId}` → `POST /pin/change` → card ACTIVE

### 4. Session
On 401: `POST /auth/refresh`, retry once. To end: `POST /auth/logout`.

### 5. Staff and admin
Officers review applications and unlock cards. Admins also manage users, audit logs and the dashboard.

All paths above start with `/api/v1`. The internal endpoints show how scoring and card modules talk. In a single Spring Boot app you can call those service methods directly and skip exposing them.

## All endpoints

| # | Method | Path | Access |
|---|---|---|---|
| 1 | GET | `/api/v1/auth/csrf` | Public |
| 2 | POST | `/api/v1/auth/register` | Public |
| 3 | POST | `/api/v1/auth/login` | Public |
| 4 | POST | `/api/v1/auth/refresh` | Refresh cookie |
| 5 | POST | `/api/v1/auth/logout` | Refresh cookie |
| 6 | GET | `/api/v1/auth/me` | Any role |
| 7 | PUT | `/api/v1/auth/password` | Any role |
| 8 | POST | `/api/v1/applications` | CUSTOMER |
| 9 | GET | `/api/v1/applications` | CUSTOMER |
| 10 | GET | `/api/v1/applications/{applicationId}` | CUSTOMER |
| 11 | GET | `/api/v1/cards` | CUSTOMER |
| 12 | GET | `/api/v1/cards/{cardId}` | CUSTOMER |
| 13 | POST | `/api/v1/cards/credentials/{applicationId}` | CUSTOMER |
| 14 | POST | `/api/v1/pin/change` | CUSTOMER |
| 15 | GET | `/api/v1/staff/applications` | CREDIT_OFFICER, ADMIN |
| 16 | GET | `/api/v1/staff/applications/{applicationId}` | CREDIT_OFFICER, ADMIN |
| 17 | POST | `/api/v1/staff/cards/{cardId}/unlock` | CREDIT_OFFICER, ADMIN |
| 18 | GET | `/api/v1/admin/users` | ADMIN |
| 19 | POST | `/api/v1/admin/users` | ADMIN |
| 20 | PATCH | `/api/v1/admin/users/{userId}` | ADMIN |
| 21 | GET | `/api/v1/admin/audit-logs` | ADMIN |
| 22 | GET | `/api/v1/admin/dashboard` | ADMIN |
| 23 | POST | `/api/v1/internal/scores/evaluate` | X-Internal-Key |
| 24 | GET | `/api/v1/internal/scores/{customerId}` | X-Internal-Key |
| 25 | POST | `/api/v1/internal/cards` | X-Internal-Key |
| 26 | POST | `/api/v1/internal/cards/verify` | X-Internal-Key |
| 27 | PUT | `/api/v1/internal/cards/{cardId}/pin` | X-Internal-Key |

## Reference files
- `docs/api-documentation.md`: request and response JSON for every endpoint
- `docs/openapi.json`: paste into https://editor.swagger.io to view as Swagger
- `docs/task-division.md`: who builds what, requirement coverage and priorities
