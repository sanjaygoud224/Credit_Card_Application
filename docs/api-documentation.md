# API documentation

Base URL: `http://localhost:8080`

## Authentication and cookies
| Cookie | Flags | Path | Lifetime |
|---|---|---|---|
| accessToken (JWT) | HttpOnly, Secure, SameSite=Lax | /api | 15 minutes |
| refreshToken | HttpOnly, Secure, SameSite=Strict | /api/v1/auth | 7 days |
| XSRF-TOKEN | Secure, SameSite=Lax, readable by JS | / | Session |

- POST, PUT and PATCH send the header `X-XSRF-TOKEN`. Internal endpoints are exempt.
- Make `Secure` configurable for local HTTP.
- React uses `withCredentials: true` and `withXSRFToken: true`. No tokens in localStorage.

## Errors
```json
{
  "timestamp": "2026-12-31T10:15:30Z",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "message": "One or more fields are invalid",
  "path": "/api/v1/auth/register",
  "fieldErrors": [
    {
      "field": "email",
      "message": "Enter a valid email address"
    }
  ]
}
```
Common errors: 400 VALIDATION_FAILED, 401 UNAUTHORIZED, 401 TOKEN_EXPIRED, 403 FORBIDDEN, 403 CSRF_INVALID, 500 INTERNAL_ERROR.

## Endpoints

### Auth

#### 1. Get CSRF token
`GET /api/v1/auth/csrf`  
Access: Public · Success: 200

Also sets the XSRF-TOKEN cookie.

Response:
```json
{
  "headerName": "X-XSRF-TOKEN",
  "token": "<csrf-token>"
}
```

#### 2. Signup
`POST /api/v1/auth/register`  
Access: Public · Success: 201

Password: 8+ characters with upper, lower, digit and symbol. Role is always CUSTOMER.

Request:
```json
{
  "firstName": "Asha",
  "lastName": "Rao",
  "email": "asha@example.com",
  "password": "Str0ng@Pass",
  "confirmPassword": "Str0ng@Pass"
}
```

Response:
```json
{
  "userId": "USR-501",
  "customerId": "CUS-501",
  "firstName": "Asha",
  "lastName": "Rao",
  "email": "asha@example.com",
  "role": "CUSTOMER"
}
```

Errors: 409 EMAIL_ALREADY_EXISTS

#### 3. Login
`POST /api/v1/auth/login`  
Access: Public · Success: 200

Sets accessToken and refreshToken cookies. 5 failures lock the account for 15 minutes.

Request:
```json
{
  "email": "asha@example.com",
  "password": "Str0ng@Pass"
}
```

Response:
```json
{
  "userId": "USR-501",
  "firstName": "Asha",
  "email": "asha@example.com",
  "role": "CUSTOMER",
  "expiresInSeconds": 900
}
```

Errors: 401 INVALID_CREDENTIALS, 403 ACCOUNT_DISABLED, 423 ACCOUNT_LOCKED

#### 4. Refresh session
`POST /api/v1/auth/refresh`  
Access: Refresh cookie · Success: 200

Replaces both cookies.

Response:
```json
{
  "expiresInSeconds": 900
}
```

Errors: 401 REFRESH_TOKEN_INVALID

#### 5. Logout
`POST /api/v1/auth/logout`  
Access: Refresh cookie · Success: 204

Revokes the refresh token and clears cookies.

#### 6. Current user
`GET /api/v1/auth/me`  
Access: Any role · Success: 200

customerId is null for staff.

Response:
```json
{
  "userId": "USR-501",
  "customerId": "CUS-501",
  "firstName": "Asha",
  "lastName": "Rao",
  "email": "asha@example.com",
  "role": "CUSTOMER"
}
```

#### 7. Change account password
`PUT /api/v1/auth/password`  
Access: Any role · Success: 204

Revokes all refresh tokens and clears cookies.

Request:
```json
{
  "currentPassword": "Str0ng@Pass",
  "newPassword": "N3wer@Pass",
  "confirmPassword": "N3wer@Pass"
}
```

Errors: 400 CURRENT_PASSWORD_WRONG

### Applications

#### 8. Submit application
`POST /api/v1/applications`  
Access: CUSTOMER · Success: 202

Age 18+, salary above 0. employment.type: SALARIED or SELF_EMPLOYED (employerName optional). identity.type: PASSPORT, NATIONAL_ID, DRIVING_LICENSE.

Request:
```json
{
  "dateOfBirth": "1995-04-12",
  "mobile": "+919000000000",
  "employment": {
    "type": "SALARIED",
    "employerName": "Example Ltd",
    "annualSalaryUsd": 90000,
    "existingCardCount": 0
  },
  "identity": {
    "type": "PASSPORT",
    "number": "X1234567"
  }
}
```

Response:
```json
{
  "applicationId": "APP-1001",
  "status": "SUBMITTED",
  "submittedAt": "2026-12-31T10:15:30Z"
}
```

Errors: 409 DUPLICATE_APPLICATION

#### 9. List my applications
`GET /api/v1/applications`  
Access: CUSTOMER · Success: 200

Query: page, size.

Response:
```json
{
  "content": [
    {
      "applicationId": "APP-1001",
      "status": "APPROVED",
      "submittedAt": "2026-12-31T10:15:30Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1
}
```

#### 10. Application status
`GET /api/v1/applications/{applicationId}`  
Access: CUSTOMER · Success: 200

Status: SUBMITTED, SCORING, APPROVED, DOCUMENTS_REQUIRED, REJECTED (reserved).

Response:
```json
{
  "applicationId": "APP-1001",
  "status": "APPROVED",
  "creditScore": 150,
  "cardId": "CARD-9001",
  "cardType": "VISA",
  "creditLimitUsd": 10000,
  "message": "Your card is ready",
  "submittedAt": "2026-12-31T10:15:30Z"
}
```

Errors: 404 APPLICATION_NOT_FOUND

### Cards

#### 11. List my cards
`GET /api/v1/cards`  
Access: CUSTOMER · Success: 200

Card status: PIN_CHANGE_REQUIRED, ACTIVE, LOCKED.

Response:
```json
[
  {
    "cardId": "CARD-9001",
    "maskedCardNumber": "**** **** **** 1111",
    "cardType": "VISA",
    "creditLimitUsd": 10000,
    "status": "PIN_CHANGE_REQUIRED"
  }
]
```

#### 12. Get one card
`GET /api/v1/cards/{cardId}`  
Access: CUSTOMER · Success: 200

Response:
```json
{
  "cardId": "CARD-9001",
  "applicationId": "APP-1001",
  "maskedCardNumber": "**** **** **** 1111",
  "cardType": "VISA",
  "creditLimitUsd": 10000,
  "status": "PIN_CHANGE_REQUIRED",
  "issuedAt": "2026-12-31T10:15:30Z"
}
```

Errors: 404 CARD_NOT_FOUND

#### 13. Reveal credentials once
`POST /api/v1/cards/credentials/{applicationId}`  
Access: CUSTOMER · Success: 200

Response must send Cache-Control: no-store.

Response:
```json
{
  "cardId": "CARD-9001",
  "cardNumber": "4111111111111111",
  "firstTimePin": "4827",
  "cardType": "VISA",
  "creditLimitUsd": 10000
}
```

Errors: 404 CARD_NOT_FOUND, 409 CREDENTIALS_ALREADY_VIEWED

### PIN

#### 14. Change first-time PIN
`POST /api/v1/pin/change`  
Access: CUSTOMER · Success: 200

Locks after 3 failures. Every attempt is audited.

Request:
```json
{
  "cardNumber": "4111111111111111",
  "firstTimePin": "4827",
  "identityNumber": "X1234567",
  "newPin": "7391",
  "confirmPin": "7391"
}
```

Response:
```json
{
  "message": "PIN changed successfully",
  "cardStatus": "ACTIVE"
}
```

Errors: 401 INVALID_DETAILS, 409 PIN_ALREADY_CHANGED, 423 CARD_LOCKED

### Staff

#### 15. List all applications
`GET /api/v1/staff/applications`  
Access: CREDIT_OFFICER, ADMIN · Success: 200

Query: status (optional), page, size.

Response:
```json
{
  "content": [
    {
      "applicationId": "APP-1002",
      "customerName": "Ravi Kumar",
      "status": "DOCUMENTS_REQUIRED",
      "creditScore": 50,
      "submittedAt": "2026-12-31T10:15:30Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1
}
```

#### 16. View one application
`GET /api/v1/staff/applications/{applicationId}`  
Access: CREDIT_OFFICER, ADMIN · Success: 200

Response:
```json
{
  "applicationId": "APP-1002",
  "customerId": "CUS-502",
  "customerName": "Ravi Kumar",
  "email": "ravi@example.com",
  "dateOfBirth": "1998-08-20",
  "employment": {
    "type": "SELF_EMPLOYED",
    "employerName": null,
    "annualSalaryUsd": 30000,
    "existingCardCount": 0
  },
  "identity": {
    "type": "NATIONAL_ID",
    "maskedNumber": "******4321"
  },
  "status": "DOCUMENTS_REQUIRED",
  "creditScore": 50,
  "cardId": null,
  "submittedAt": "2026-12-31T10:15:30Z"
}
```

Errors: 404 APPLICATION_NOT_FOUND

#### 17. Unlock card
`POST /api/v1/staff/cards/{cardId}/unlock`  
Access: CREDIT_OFFICER, ADMIN · Success: 200

Resets the failure count; audited.

Request:
```json
{
  "reason": "Customer identity confirmed"
}
```

Response:
```json
{
  "cardId": "CARD-9001",
  "status": "PIN_CHANGE_REQUIRED"
}
```

Errors: 404 CARD_NOT_FOUND, 409 CARD_NOT_LOCKED

### Admin

#### 18. List users
`GET /api/v1/admin/users`  
Access: ADMIN · Success: 200

Query: role, page, size.

Response:
```json
{
  "content": [
    {
      "userId": "USR-2",
      "firstName": "Meena",
      "lastName": "Shah",
      "email": "meena@bank.example",
      "role": "CREDIT_OFFICER",
      "enabled": true
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1
}
```

#### 19. Create staff user
`POST /api/v1/admin/users`  
Access: ADMIN · Success: 201

role: CREDIT_OFFICER or ADMIN.

Request:
```json
{
  "firstName": "Meena",
  "lastName": "Shah",
  "email": "meena@bank.example",
  "temporaryPassword": "Temp@1234",
  "role": "CREDIT_OFFICER"
}
```

Response:
```json
{
  "userId": "USR-2",
  "email": "meena@bank.example",
  "role": "CREDIT_OFFICER",
  "enabled": true
}
```

Errors: 409 EMAIL_ALREADY_EXISTS

#### 20. Update staff user
`PATCH /api/v1/admin/users/{userId}`  
Access: ADMIN · Success: 200

Request:
```json
{
  "role": "ADMIN",
  "enabled": true
}
```

Response:
```json
{
  "userId": "USR-2",
  "email": "meena@bank.example",
  "role": "ADMIN",
  "enabled": true
}
```

Errors: 404 USER_NOT_FOUND, 409 CANNOT_MODIFY_SELF, 422 ROLE_CHANGE_NOT_ALLOWED

#### 21. Audit logs
`GET /api/v1/admin/audit-logs`  
Access: ADMIN · Success: 200

Query: action (PIN_CHANGED, PIN_CHANGE_FAILED, CARD_UNLOCKED), page, size.

Response:
```json
{
  "content": [
    {
      "auditId": "AUD-1",
      "action": "PIN_CHANGE_FAILED",
      "actorUserId": "USR-501",
      "targetId": "CARD-9001",
      "outcome": "FAILURE",
      "timestamp": "2026-12-31T10:15:30Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1
}
```

#### 22. Dashboard summary
`GET /api/v1/admin/dashboard`  
Access: ADMIN · Success: 200

Response:
```json
{
  "totalApplications": 12,
  "approved": 8,
  "documentsRequired": 3,
  "inProgress": 1,
  "rejected": 0
}
```

### Internal

#### 23. Evaluate score
`POST /api/v1/internal/scores/evaluate`  
Access: X-Internal-Key · Success: 200

Stored score wins. Else: 2+ cards 300; salary >200000 500; 50000-200000 150; below 50000 50.

Request:
```json
{
  "customerId": "CUS-501",
  "annualSalaryUsd": 90000,
  "existingCardCount": 0
}
```

Response:
```json
{
  "customerId": "CUS-501",
  "score": 150,
  "source": "CALCULATED"
}
```

#### 24. Get stored score
`GET /api/v1/internal/scores/{customerId}`  
Access: X-Internal-Key · Success: 200

Response:
```json
{
  "customerId": "CUS-501",
  "score": 150,
  "source": "EXISTING"
}
```

Errors: 404 SCORE_NOT_FOUND

#### 25. Issue card
`POST /api/v1/internal/cards`  
Access: X-Internal-Key · Success: 201

500+ PLATINUM 40000; 300-499 GOLD 20000; 150-299 VISA 10000; below 150 documents required.

Request:
```json
{
  "applicationId": "APP-1001",
  "customerId": "CUS-501",
  "identityNumber": "X1234567",
  "score": 150
}
```

Response:
```json
{
  "cardId": "CARD-9001",
  "cardType": "VISA",
  "creditLimitUsd": 10000
}
```

Errors: 409 CARD_ALREADY_ISSUED, 422 SCORE_NOT_ELIGIBLE

#### 26. Verify card details
`POST /api/v1/internal/cards/verify`  
Access: X-Internal-Key · Success: 200

Request:
```json
{
  "customerId": "CUS-501",
  "cardNumber": "4111111111111111",
  "firstTimePin": "4827",
  "identityNumber": "X1234567"
}
```

Response:
```json
{
  "cardId": "CARD-9001"
}
```

Errors: 401 INVALID_DETAILS, 409 PIN_ALREADY_CHANGED, 423 CARD_LOCKED

#### 27. Update PIN
`PUT /api/v1/internal/cards/{cardId}/pin`  
Access: X-Internal-Key · Success: 204

Request:
```json
{
  "newPin": "7391"
}
```

Errors: 404 CARD_NOT_FOUND
