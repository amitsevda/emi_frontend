# EMI Finance Frontend

The React admin portal for the EMI Finance loan management system. It provides
an interface for administrators to monitor loans, manage customers, review
repayment schedules, and record EMI payments.

## Features

- Admin login with bearer-token authentication
- Administration page for changing the signed-in administrator's password
- Dashboard with customer, loan, disbursement, and payment summaries
- Customer listing, creation, viewing, and editing
- Loan listing, detail views, approval, rejection, disbursement, and closing
- Repayment schedule and EMI payment management
- Responsive sidebar and navigation
- Toast notifications for API success and error feedback

## Tech Stack

- React 19
- TypeScript
- Vite 8
- React Router
- Redux Toolkit
- Axios
- Tailwind CSS 4
- Lucide React
- React Toastify

## Prerequisites

- Node.js 18 or newer
- npm
- A running EMI Finance backend API

## Installation

From the repository root:

```bash
cd frontend
npm install
```

## Environment Configuration

Create a `.env` file in the `frontend` directory if it does not already exist,
and configure the backend API base URL:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend reads this value through `src/services/api.ts`. Restart the Vite
development server after changing environment variables.

## Running the Application

Start the development server:

```bash
npm run dev
```

Vite will print the local URL in the terminal. The default is normally
`http://localhost:5173`.

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the app for production |
| `npm run lint` | Run ESLint |
| `npm run preview` | Serve the production build locally |

## Application Routes

| Route | Description |
| --- | --- |
| `/login` | Administrator sign-in |
| `/` | Dashboard overview |
| `/customers` | Customer management |
| `/customers/:id` | Customer details and editing |
| `/loans` | Loan application management |
| `/loans/:id` | Loan details and status actions |
| `/payments` | Repayment schedules and EMI payments |
| `/admin` | Administrator account and password settings |

Protected application routes require an `adminToken` value in browser local
storage. The login page requests a token from the backend and stores it after
a successful response.

## Project Structure

```text
frontend/
├── public/                 # Static public assets
├── src/
│   ├── app/                # Redux store and typed hooks
│   ├── assets/             # Images and local assets
│   ├── components/         # Shared layout and UI components
│   ├── features/           # Redux slices for application data
│   ├── pages/              # Route-level pages
│   ├── services/api.ts     # Axios client and backend API methods
│   ├── App.tsx             # Routes and protected layout
│   ├── main.tsx            # React entry point
│   └── index.css           # Global styles
├── .env                    # Local environment variables
├── package.json
└── vite.config.ts
```

## Backend API

The frontend sends requests to the URL configured by `VITE_API_URL`. Protected
API calls send a bearer token from `localStorage` using the
`Authorization: Bearer <token>` header.

Authentication and application endpoints currently include:

- `POST /auth/login`
- `POST /auth/change-password` (authenticated; accepts `currentPassword` and `newPassword`)
- `GET, POST /customers`
- `GET, PUT /customers/:id`
- `GET, POST /loans`
- `GET /loans/:id`
- `PATCH /loans/:id/approve`
- `PATCH /loans/:id/reject`
- `PATCH /loans/:id/disburse`
- `PATCH /loans/:id/close`
- `GET /dashboard`
- `GET /repayments/all-schedules`
- `POST /repayments/pay/:id`

## Development Notes

- Protected routing currently checks for `adminToken` in local storage.
- API errors are shown through React Toastify where user feedback is handled.
- Keep `.env` values local and do not commit credentials or private API keys.
- The backend must allow the frontend origin for CORS and cookies when
  cross-origin requests are used.

## Technical Interview Answers

### 1. Authentication and authorization

The current frontend uses a demo/JWT-style flow: the login page calls
`POST /auth/login`, stores the returned token in `localStorage`, and sends it
as `Authorization: Bearer <token>` for protected API requests. Route
protection only checks whether `adminToken` exists.

For a production deployment, I would use short-lived access tokens in
secure, HTTP-only, SameSite cookies and rotate refresh tokens using a backend
session store or refresh-token table. I would also add server-side RBAC, so
only authorized admin roles can access customer, loan, dashboard, and payment
operations. Server middleware must verify every token, role, and resource
permission; a React route or hidden button is not authorization.

- Passwords should be stored only as Argon2id or bcrypt hashes with unique
  salts, never in plain text or reversible encryption.
- The login API should enforce input validation, rate limiting, account
  lockout or progressive delays, and generic authentication errors.
- Sessions/tokens should have short expiry, secure rotation, revocation,
  secure cookie flags, HTTPS-only transport, and logout invalidation.
- APIs should use HTTPS, strict CORS, request validation, least-privilege database credentials.

### 2. Frontend, backend, and data structure

This repository currently contains the frontend only. The frontend is divided
into route-level pages, reusable components, Redux Toolkit features, and an
Axios API service:

- React Router defines public and protected screens.
- React and Redux hold transient UI and API state.
- Axios centralizes the API base URL and bearer-token headers.
- Page components fetch and transform API records into view models.
- `src/features/` provides customers, loans, payments, and dashboard slices.
- The backend and database are external to this repository; their schemas,
  migrations, relationships, and constraints are not visible here.

React and Vite provide a fast component-based development workflow. Redux
Toolkit is used for predictable shared state; React Router handles navigation;
Axios centralizes HTTP behavior; Tailwind CSS provides a responsive utility
UI; and TypeScript makes API and component shapes explicit. The chosen
libraries separate presentation, routing, state, and network concerns without
coupling every page to the data-access implementation.

The backend should expose resource-oriented customer, loan, repayment, and
dashboard endpoints and own all validation and database relationships.
Suggested domain relationships are:

- one customer to many loans;
- one loan to many repayment installments;
- one repayment installment to at most one successful payment record;
- dashboard data to aggregate these resources rather than duplicate totals.

Database keys and constraints should enforce those relationships. Foreign keys
should prevent orphaned records, uniqueness constraints should prevent
duplicate installments or successful payments, and state changes should occur
inside database transactions.

### 3. EMI amounts, rounding, and status transitions

The frontend assumes the backend supplies authoritative EMI, interest, total
repayment, and installment values. It converts API strings to numbers,
formats INR amounts with up to two decimal places, and formats dates for the
Indian locale. The browser does not calculate EMI or loan totals.

The backend should perform EMI calculations and persist currency values using
a decimal type or integer minor units, not binary floating-point. All EMI
components should use a documented rounding rule, such as rounding each
calculated value to two decimal places and applying any final-EMI adjustment
to the last installment. The frontend's two-decimal display must not introduce
new arithmetic.

The visible loan lifecycle is:

`pending -> approved -> disbursed -> closed`

There is also a `rejected` terminal state. The loan details page only enables
the approve, reject, disburse, or close action appropriate to the currently
displayed status. Reject and disburse/close actions require a confirmation
dialog. After a successful API response, the Redux loan state is updated and
the detail data is refreshed.

The backend must independently enforce the same transitions with an allowed
transition table or state machine. UI checks are presentation logic only:
direct, repeated, or stale API requests must not bypass an invalid transition,
and database constraints or conditional updates must verify the current state.

### 4. Duplicate payments and concurrent requests

The frontend does not contain the final guarantee against duplicate payments:
it sends the selected installment ID and payment date, refreshes repayment
data after success, and displays API errors. It currently does not have an
idempotency key or a disabled-in-progress state for the payment request, so
those protections must be implemented by the API and database.

The backend should use an idempotency key generated by the client or a
uniquely constrained payment reference. Combined with a database transaction,
the server should:

1. lock or atomically update the target repayment row;
2. verify that the installment is unpaid;
3. insert or update one payment record;
4. mark the installment as paid;
5. update all related loan totals or status only after the payment succeeds;
6. commit once, or roll back the complete operation on failure.

The database should enforce a unique constraint for the same successful
payment/installment combination and use row locking or optimistic version
checks for concurrent state changes. This ensures that a retry or simultaneous
request returns the original result or an already-paid response instead of
creating a second payment.

The frontend can improve usability with a per-button loading/disabled state,
an idempotency key or stable payment reference, request de-duplication, and a
refreshed view after success. These remain a secondary safeguard; the
database transaction is the source of truth.

### 5. AI-generated code testing and review

The project has not yet had a complete automated test suite. Validation should
combine `npm run lint`, `npm run build`, and focused browser/API testing. I
would test login and logout, protected-route redirects, loading/error/empty
states, customer and loan forms, every loan transition, EMI payment success
and failure, duplicate submissions, network errors, and common mobile widths.
Backend integration should add API contract tests and database transaction tests.

I reviewed and corrected AI-generated areas in the frontend, including:

- handling Axios errors consistently instead of assuming every error is a
  JavaScript `Error`;
- validating loan route IDs before calling the API;
- adding loading, error, retry, and empty states;
- using Redux updates for status changes and refreshing loan details afterward;
- adding confirmation for irreversible reject, disburse, and close actions;
- grouping repayment schedules by loan and sorting installments;
- formatting INR values consistently;
- ensuring the frontend does not claim to calculate authoritative EMI values
  or enforce backend-only authorization.

Remaining verification is necessary because this repository currently has no
unit, integration, or end-to-end test suite in its scripts. Code review should
also verify API response assumptions, stale Redux state, race conditions,
accessibility, and failure handling before release.

### 6. Production deployment and security

I would build the frontend with `npm run build`, serve `dist/` through a
CDN or HTTPS reverse proxy such as Nginx, and keep the backend and database
on private network resources. `VITE_API_URL` should be an environment-specific,
public API origin rather than a fixed LAN address. The pipeline should install
dependencies deterministically, run lint/build/tests, scan dependencies,
build an immutable artifact, deploy it atomically, and support rollback.

Production security should include:

- HTTPS/TLS everywhere, HSTS, strict CSP, and security headers;
- secure HTTP-only cookies or short-lived bearer tokens with refresh rotation;
- server-side RBAC and authorization on every endpoint;
- strict CORS, CSRF protection where needed, input and size validation,
  rate limiting, and brute-force protection;
- HTTPS backend/database connections and rotated secret management;
- least-privilege database credentials, backups, restore drills, audit logs,
  monitoring, and alerting;
- dependency and container/image vulnerability scans.

Remaining limitations in the current frontend include:

- authentication relies on a token in `localStorage`;
- protected routing is only a UI check and has no refresh or logout
  invalidation flow;
- no role or permission model exists in the frontend;
- API and business-rule validation is not visible in this repository;
- EMI calculations, rounding, and database consistency depend entirely on the
  unavailable backend implementation;
- payment actions have no dedicated frontend idempotency key or
  de-duplication state;
- automated tests, CI configuration, and runtime configuration guidance are
  incomplete;
- the current `.env` contains a private-network API address and should be
  replaced with environment-specific deployment configuration.
