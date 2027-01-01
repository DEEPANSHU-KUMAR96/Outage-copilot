# Outage Copilot

**Outage Copilot** is a Microsoft 365 service-monitoring and email-continuity dashboard. It checks configured endpoints, records incidents, sends Telegram alerts, and provides an AI-assisted email workflow when a user's normal email service is unavailable.

| Resource | Link |
| --- | --- |
| Live application | [outage-copilot.vercel.app](https://outage-copilot.vercel.app) |
| Backend API | [outage-copilot.onrender.com](https://outage-copilot.onrender.com) |
| API health | [GET /api/health](https://outage-copilot.onrender.com/api/health) |

## Product screenshots

### Sign-in

![Outage Copilot sign-in page](docs/images/login.png)

### Live service dashboard

![Outage Copilot live service dashboard](docs/images/dashboard.png)

### AI-assisted email composer

![Outage Copilot AI-assisted email composer](docs/images/email-composer.png)

## Contents

- [Product features](#product-features)
- [Product screenshots](#product-screenshots)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API overview](#api-overview)
- [Deployment](#deployment)
- [Team collaboration](#team-collaboration)
- [Security and operations](#security-and-operations)
- [Current limitations](#current-limitations)

## Product features

- **Live service health:** periodically probes Microsoft Graph, Microsoft login, Outlook web, and Outlook.com. The configured check interval defaults to 60 seconds.
- **Incident history:** records service outages and recoveries. An incident is opened after two consecutive failed checks and is resolved when the service recovers.
- **Operational dashboard:** presents service status, response times, incident history, and summary metrics. The frontend refreshes status data and receives live updates over Socket.IO.
- **Telegram notifications:** queues alerts for incident openings and recoveries. Newly opened incidents can include an AI-generated summary. A Redis lock ensures only one backend instance polls Telegram updates at a time.
- **AI-assisted email:** generates a short email draft from a situation description, with professional, friendly, or formal tone and English, Hindi, or Hinglish language options.
- **Queued email delivery:** accepts an email and processes delivery asynchronously through Brevo. Email jobs can be queried by their job ID.
- **Authentication:** supports email/password and Google sign-in. Protected API requests use an HTTP-only session cookie.

> The monitored services and product capabilities are determined by the deployed code and its environment configuration. Dashboard values change as probes run and are not an availability guarantee.

## Architecture

```text
React + Vite frontend
   | REST API (Axios)                 | Socket.IO
   v                                  v
Express backend ----------------- Socket.IO server
   |             |              |
   |             |              +-- Google ID-token verification
   |             +-- MongoDB: users, service status, incidents
   +-- Redis + BullMQ: scheduled checks, email jobs, alert jobs
                     |                 |
                     v                 v
                   Brevo             Telegram
                     |
                     +-- Groq powers email drafts and incident summaries
```

The backend starts its queue workers alongside the HTTP and Socket.IO servers. MongoDB stores application and monitoring data; Redis backs BullMQ queues and the recurring status-check job.

## Repository structure

```text
.
├── Backend/
│   ├── server.js                 # Connects services, starts HTTP server and workers
│   ├── scripts/                  # Standalone integration/smoke-test scripts
│   └── src/
│       ├── checks/               # HTTP endpoint checks
│       ├── config/               # Environment, database, Redis and target services
│       ├── controllers/          # HTTP request handlers
│       ├── middlewares/          # Authentication, errors and rate limits
│       ├── models/               # MongoDB models
│       ├── providers/            # Google, Groq, Brevo and Telegram integrations
│       ├── queues/               # BullMQ queues and recurring schedules
│       ├── routes/               # REST API routes
│       ├── services/             # Application and domain logic
│       ├── sockets/              # Authenticated Socket.IO events
│       └── workers/              # Background job processors
└── Frontend/
    └── src/
        ├── app/                  # App shell and Redux store
        ├── features/             # Auth, status, email, AI and realtime features
        ├── routes/               # Frontend routing and protected routes
        ├── api/                  # Axios API client
        └── socket/               # Socket.IO client
```

## Technology stack

- **Frontend:** React, Vite, Redux Toolkit, React Router, Axios, Socket.IO Client, Tailwind CSS.
- **Backend:** Node.js, Express, Mongoose, Socket.IO.
- **Data and jobs:** MongoDB, Redis, BullMQ.
- **Integrations:** Google Identity Services, Groq, Brevo, Telegram Bot API.
- **Hosting:** Vercel (frontend) and Render (backend), as currently configured.

## Getting started

### Prerequisites

- Node.js (22 LTS recommended) and npm.
- MongoDB and Redis, either local instances or reachable development services.
- Credentials for the integrations required by the backend configuration. See [Environment variables](#environment-variables).

### 1. Configure the backend

In a terminal:

```powershell
cd Backend
npm ci
```

Create `Backend/.env` and populate it with the variables in the backend table below. A local setup commonly uses:

```dotenv
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/outage-copilot
REDIS_URL=redis://127.0.0.1:6379
CLIENT_URL=http://localhost:5173

BREVO_API_KEY=replace-with-your-brevo-api-key
BREVO_SEND_URL=https://api.brevo.com/v3/smtp/email
EMAIL_FROM_EMAIL=verified-sender@example.com
EMAIL_FROM_NAME=Outage Copilot

TELEGRAM_BOT_TOKEN=replace-with-your-telegram-bot-token
TELEGRAM_CHAT_IDS=replace-with-your-chat-id

GROQ_API_KEY=replace-with-your-groq-api-key
GROQ_MODEL=llama-3.3-70b-versatile

JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1h
GOOGLE_CLIENT_ID=replace-with-your-google-oauth-client-id
STATUS_CHECK_INTERVAL_MS=60000
```

These are examples, not working credentials. The current backend validates all listed integration and auth variables during startup, so supply real values even if you are not exercising every integration. Never commit `.env` files or real credentials.

Start MongoDB and Redis, then run the backend:

```powershell
npm run dev
```

The local API will listen on port `3000` with the example configuration. The health endpoint is `http://localhost:3000/api/health`.

### 2. Configure the frontend

Open a second terminal:

```powershell
cd Frontend
npm ci
```

For local development, the Vite proxy forwards `/api` and `/socket.io` to `http://localhost:3000` by default. Do not set a production API URL in your local frontend environment unless you intentionally want to use the hosted backend.

Create `Frontend/.env.local`:

```dotenv
VITE_GOOGLE_CLIENT_ID=replace-with-your-google-oauth-client-id
```

The Google client ID must match `GOOGLE_CLIENT_ID` in the backend. For local Google sign-in, authorize `http://localhost:5173` in the Google Cloud OAuth client settings.

Start Vite:

```powershell
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Available scripts

| Directory | Command | Purpose |
| --- | --- | --- |
| `Backend` | `npm test` | Run backend Jest unit tests |
| `Backend` | `npm run dev` | Run the API with Nodemon |
| `Backend` | `npm start` | Run the API in production mode |
| `Frontend` | `npm run dev` | Start the Vite development server |
| `Frontend` | `npm run build` | Create the production frontend build |
| `Frontend` | `npm run preview` | Preview the built frontend locally |
| `Frontend` | `npm run lint` | Run ESLint |

## Environment variables

### Backend

The backend loads `Backend/.env`. Values marked **Required** are checked at startup by the current configuration.

| Variable | Required | Description |
| --- | :---: | --- |
| `PORT` | Yes | HTTP port. Render supplies this for deployed services; use `3000` locally with the default Vite proxy. |
| `NODE_ENV` | No | Runtime environment, for example `development` or `production`. |
| `MONGO_URI` | Yes | MongoDB connection URI. |
| `REDIS_URL` | Yes | Redis connection URI. Use a TLS URI such as `rediss://...` when required by the provider. |
| `CLIENT_URL` | Yes | Comma-separated, exact frontend origins allowed by CORS and Socket.IO, e.g. `http://localhost:5173,https://outage-copilot.vercel.app`. Do not include paths. |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth Web client ID. Must match the frontend client ID. |
| `JWT_SECRET` | Yes | Long, random secret used to sign session tokens. |
| `JWT_EXPIRES_IN` | Yes | Token lifetime accepted by `jsonwebtoken`, e.g. `1h` or `7d`. |
| `BREVO_API_KEY` | Yes | Brevo API key used for email delivery. |
| `BREVO_SEND_URL` | Yes | Brevo send-email endpoint; commonly `https://api.brevo.com/v3/smtp/email`. |
| `EMAIL_FROM_EMAIL` | Yes | Verified sender address configured in Brevo. |
| `EMAIL_FROM_NAME` | Yes | Display name used for outgoing email. |
| `TELEGRAM_BOT_TOKEN` | Yes | Telegram bot token. |
| `TELEGRAM_CHAT_IDS` | Yes | One or more comma-separated Telegram chat IDs to notify. |
| `GROQ_API_KEY` | Yes | Groq API key for AI-powered features. |
| `GROQ_MODEL` | Yes | Groq model identifier, e.g. `llama-3.3-70b-versatile`. |
| `STATUS_CHECK_INTERVAL_MS` | No | Status-check interval in milliseconds; defaults to `60000`. |

### Frontend

Frontend variables are injected at build time by Vite. Do not place private API keys in frontend environment variables.

| Variable | Required | Description |
| --- | :---: | --- |
| `VITE_GOOGLE_CLIENT_ID` | For Google sign-in | Public OAuth Web client ID; must match the backend client ID. |
| `VITE_API_URL` | For direct API access | Backend origin, e.g. `https://outage-copilot.onrender.com`; the app adds `/api`. |
| `VITE_API_BASE_URL` | Alternative to `VITE_API_URL` | Full API base URL, e.g. `https://outage-copilot.onrender.com/api`. |
| `VITE_SOCKET_URL` | Optional | Backend origin for Socket.IO. Defaults to the API origin (or the current origin when using the Vite proxy). |

Use either `VITE_API_URL` or `VITE_API_BASE_URL` for a deployed frontend. For local proxy-based development, leave both unset.

## API overview

All API paths are prefixed with `/api`. Authenticated endpoints require a valid session cookie.

| Method | Path | Authentication | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Reports API uptime and MongoDB/Redis connectivity. Returns `503` if a dependency is unavailable. |
| `POST` | `/auth/register` | Public | Register with email and password. |
| `POST` | `/auth/login` | Public | Sign in with email and password. |
| `POST` | `/auth/google` | Public | Exchange a Google ID-token credential for an application session. |
| `POST` | `/auth/logout` | Public | Clear the session cookie. |
| `GET` | `/auth/me` | Required | Return the current authenticated user. |
| `GET` | `/status` | Public | Get monitored service statuses. |
| `GET` | `/status/incidents` | Public | Get recent incident history. |
| `POST` | `/ai/draft` | Required | Generate an email draft from a situation, tone, and language. |
| `POST` | `/emails` | Required | Queue an email for delivery. Provide a recipient, subject, and HTML or text body. |
| `GET` | `/emails/:id` | Required | Get the status of the current user's queued email job. |

### Realtime events

Authenticated Socket.IO clients can receive:

- `status:updated` when a monitoring cycle completes.
- `email:updated` when one of the current user's email jobs changes state.

## Deployment

### Vercel frontend

1. Deploy the `Frontend` directory as the Vercel project root.
2. Set `VITE_API_URL=https://outage-copilot.onrender.com` (or use the full API URL with `VITE_API_BASE_URL`).
3. Set `VITE_GOOGLE_CLIENT_ID` to the OAuth client ID used by the backend.
4. Optionally set `VITE_SOCKET_URL=https://outage-copilot.onrender.com`.
5. Redeploy after changing build-time environment variables.

### Render backend

1. Deploy the `Backend` directory as the service root with `npm install`/`npm ci` and `npm start`.
2. Configure all required backend environment variables and provide reachable MongoDB and Redis services.
3. Set `CLIENT_URL=https://outage-copilot.vercel.app`. Add other trusted origins as comma-separated entries only when needed.
4. In Google Cloud Console, add `https://outage-copilot.vercel.app` to the OAuth client's **Authorized JavaScript origins**. Add `http://localhost:5173` only if local development should use this OAuth client.
5. Confirm `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` refer to the same OAuth client, then redeploy both services after configuration changes.

The browser origin must exactly match an entry in `CLIENT_URL`; scheme, hostname, and port matter. CORS allows configured origins only. Do not use `*` with credentialed authentication.

## Team collaboration

### Suggested workflow

1. Create an issue describing the user impact, expected behavior, and acceptance criteria.
2. Branch from the shared integration branch using a focused name, such as `feature/incident-filters`, `fix/google-auth-cors`, or `docs/local-setup`.
3. Keep pull requests focused. Include implementation notes, configuration or migration steps, and screenshots for UI changes.
4. Run the relevant checks before requesting review:
   - Frontend UI changes: `npm run lint` and `npm run build` from `Frontend`.
   - Backend changes: run `npm test` from `Backend`; also exercise integrations manually when changes require MongoDB, Redis, or third-party providers.
5. Request review, address feedback, and merge only after the change is verified.

GitHub Actions runs backend Jest tests and frontend lint/build checks for pull
requests targeting `main` and pushes to `main`. Successful pushes to `main`
deploy the frontend to Vercel and trigger the Render backend deployment. Add
the `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_ORG_ID`, and
`RENDER_DEPLOY_HOOK` repository secrets for main-branch deployments. Missing
deployment secrets fail the relevant deployment job with a configuration
error.

### Code organization conventions

- Keep frontend functionality within its feature area (`Frontend/src/features/<feature>`); share general UI components under `Frontend/src/components`.
- Keep backend HTTP handlers thin: routes connect to controllers, and domain logic belongs in services. External-provider calls belong in `Backend/src/providers`.
- Put asynchronous work in BullMQ queues and workers rather than blocking API requests.
- Add or update validation and error handling when introducing API inputs or integrations.
- Update this README when setup variables, public routes, deployment behavior, or team workflows change.
- Avoid committing generated build output, local caches, `.env` files, or credentials.

## Security and operations

- Store production secrets in Vercel/Render environment settings or an approved secrets manager, never in source control.
- Treat the Google OAuth client ID as public configuration, but protect API keys, bot tokens, database credentials, and `JWT_SECRET`.
- Use exact HTTPS frontend origins in production CORS configuration. Limit local origins to development workflows.
- Email sending and AI drafting require functioning third-party credentials and may incur provider usage or charges.
- Monitor Render logs and `/api/health` for backend/dependency failures. A healthy health endpoint confirms API, MongoDB, and Redis connectivity; it does not guarantee every external provider is healthy.
- If Telegram reports a `getUpdates` conflict after deployment, check that no other process or deployment is polling with the same bot token. The Redis lock coordinates instances sharing this application's Redis; it cannot coordinate external pollers.
- Add a new monitored endpoint in `Backend/src/config/services.js`; verify its expected response and avoid endpoints that block or rate-limit automated probes.

## Current limitations

- The monitored endpoint list is configured in backend source rather than through an admin UI.
- Delivery, alerts, OAuth, and AI generation depend on external providers and their availability, configuration, quotas, and credentials.
