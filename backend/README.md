# Shnoor Intern Backend

An Express backend with Prisma, Neon PostgreSQL, legacy email/password authentication, and Firebase Authentication integration supporting Email/Password and Google sign-in.

## Run the backend

1. Install packages with `npm install`.
2. Configure `.env` in the project root using `.env.example` as a template:
   - `DATABASE_URL`: Connection string for Neon PostgreSQL.
   - `PORT`: (Optional) TCP port (defaults to `3000`).
   - `FIREBASE_PROJECT_ID`: Firebase project identifier (`shnoor-intern`).
   - `FIREBASE_API_KEY`: Firebase web API key.
   - `FIREBASE_AUTH_DOMAIN`: Firebase authentication domain.
   - `FIREBASE_STORAGE_BUCKET`: Firebase storage bucket.
   - `FIREBASE_MESSAGING_SENDER_ID`: Firebase messaging sender ID.
   - `FIREBASE_APP_ID`: Firebase application ID.
3. Generate Prisma Client with `npm run prisma:generate`.
4. Apply the Prisma schema to the database with `npm run prisma:push`.
5. Start the server with `npm start`, or use `npm run dev` while developing.

The API runs on port `3000` by default.

### Neon Object Storage for images

Image bytes are uploaded directly as multipart files to a private Neon Object Storage bucket. PostgreSQL stores image metadata and object keys; new uploads are limited to 2 MB.

1. Create the `assets` bucket on the Neon branch used by the backend (`neon buckets create assets`), or set `NEON_STORAGE_BUCKET` to the name of an existing bucket.
2. Configure `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_REGION` from that branch's Neon Object Storage credentials in `.env`.
3. Apply the schema change with `npx prisma migrate deploy` (or `npm run prisma:push` for a local development database).
4. Run `npx prisma migrate deploy`. Apply pending migrations with prisma migrate deploy. Image payloads are stored directly in object storage.

The API continues to serve images through its authenticated `/api/images/:id/raw` endpoint, so bucket credentials stay on the server and existing image references remain valid.

### Create the first tenant workspace

The initial tenant administrator must be linked to an existing Firebase account by email. Set these values in `.env` before running the setup command:

```dotenv
TENANT_ADMIN_NAME="Workspace Administrator"
TENANT_ADMIN_EMAIL="admin@example.com"
TENANT_BUSINESS_NAME="Example Workspace"
TENANT_BUSINESS_TYPE="OTHERS"
TENANT_BUSINESS_PHONE="Not provided"
```

Create or sign into the Firebase account using the same email; `/api/auth/sync` links the account to its tenant workspace.

## API endpoints

### Public endpoints

#### `GET /api/health`

Returns `{ "status": "ok" }` when the API is responding.

#### `GET /api/auth/config`

Returns the public Firebase Client SDK configuration needed by frontend clients to initialize Firebase.

Response (`200 OK`):

```json
{
  "apiKey": "AIzaSyCvinLMqw4HE_edjFg2zmETGzi97H43kIc",
  "authDomain": "shnoor-intern.firebaseapp.com",
  "projectId": "shnoor-intern",
  "storageBucket": "shnoor-intern.firebasestorage.app",
  "messagingSenderId": "848586424833",
  "appId": "1:848586424833:web:178fa9c8593531a83ff600"
}
```

#### `POST /api/auth/register`

Legacy email/password registration.

Request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "a-secure-password"
}
```

Creates an account and returns HTTP `201` with the public user fields. The password is stored as a bcrypt hash.

#### `POST /api/auth/login`

Legacy email/password login.

Request:

```json
{
  "email": "ada@example.com",
  "password": "a-secure-password"
}
```

Verifies the password and returns HTTP `200` with the public user fields.

### Protected endpoints (Firebase Authentication)

All protected endpoints require an `Authorization: Bearer <idToken>` header containing a valid Firebase ID token obtained from the Firebase Client SDK.

#### `POST /api/auth/sync`

Synchronizes the authenticated Firebase user with the application database. An alias `POST /api/auth/firebase` is also available.

Headers:
- `Authorization: Bearer <FIREBASE_ID_TOKEN>`

Optional Request Body:

```json
{
  "name": "Display Name"
}
```

Behavior:
- If a user with the `firebaseUid` exists, returns the existing record idempotently.
- If a user with the verified `email` exists without a `firebaseUid`, links the Firebase UID to the existing record while preserving existing password hashes and user data.
- If the user does not exist, creates a new user record with `firebaseUid`, `email`, and `name`.

Response (`200 OK`):

```json
{
  "id": 1,
  "firebaseUid": "FIREBASE_USER_UID",
  "name": "Display Name",
  "email": "user@example.com"
}
```

#### `GET /api/auth/me`

Retrieves the authenticated user's database profile.

Headers:
- `Authorization: Bearer <FIREBASE_ID_TOKEN>`

Response (`200 OK`):

```json
{
  "id": 1,
  "firebaseUid": "FIREBASE_USER_UID",
  "name": "Display Name",
  "email": "user@example.com"
}
```

### Tenant workspace endpoints

These endpoints require a valid Firebase ID token and an active `BusinessMember` link for the signed-in `BUSINESS` account. Every query is scoped to that member's business.

| Method | Endpoint | Returns |
| --- | --- | --- |
| `GET` | `/api/tenant` | The current workspace details |
| `GET` | `/api/appointments` | Appointments with customer, service, and staff names |
| `GET` | `/api/services` | Services belonging to the current workspace |
| `GET` | `/api/staff` | Staff profiles and their service assignments |
| `GET` | `/api/branches` | Branches belonging to the current workspace |
| `GET` | `/api/billing` | The current subscription and plan usage |
| `GET` | `/api/payments/history` | Subscription payment history |

The database schema includes a `Branch` table for tenant locations. Run `npm run prisma:push` after updating the schema before starting the server.

### Error responses

All API errors return a standard JSON structure:

```json
{
  "error": {
    "message": "Error description."
  }
}
```

Common status codes:
- `400 Bad Request`: Validation failure or malformed JSON.
- `401 Unauthorized`: Missing, expired, or invalid Firebase ID token.
- `404 Not Found`: Route not found.
- `409 Conflict`: Unique constraint violation (e.g. duplicate email).
- `500 Internal Server Error`: Unexpected server error.

## File guide

### Root files

| File | Purpose |
| --- | --- |
| `.env` | Local environment values (database URL, Firebase configuration). Keep this file private. |
| `.env.example` | Template showing the environment variables the backend requires. |
| `.gitignore` | Keeps local environment files and generated Prisma Client out of version control. |
| `package.json` | Project metadata, dependencies, and npm commands. |
| `package-lock.json` | Locks dependency versions for repeatable installs. |
| `README.md` | Setup instructions, endpoint examples, and file guide. |
| `prisma.config.ts` | Configuration for Prisma CLI commands and datasource loading. |

### Application files

| File | Purpose |
| --- | --- |
| `src/app.js` | Configures Express, security headers, CORS, JSON parsing, routes, and error handling. |
| `src/server.js` | Connects Prisma, starts the HTTP server, and disconnects cleanly during shutdown. |
| `src/config/env.js` | Loads `.env` and validates the database URL, port, and Firebase configuration. |
| `src/config/firebase.js` | Initializes the Firebase Admin SDK and exports the public client configuration. |
| `src/lib/prisma.js` | Creates and exports the shared Prisma Client with the PostgreSQL adapter. |
| `src/routes/index.js` | Registers health check and authentication routes under `/api`. |
| `src/middlewares/error.middleware.js` | Converts validation, auth, duplicate-email, and unexpected errors into HTTP responses. |
| `src/middlewares/firebase-auth.middleware.js` | Verifies Firebase ID tokens from Bearer headers and attaches `req.user`. |
| `src/modules/auth/auth.routes.js` | Maps authentication routes (`/register`, `/login`, `/sync`, `/firebase`, `/me`, `/config`). |
| `src/modules/auth/auth.controller.js` | Handles HTTP requests and dispatches responses for authentication workflows. |
| `src/modules/auth/auth.service.js` | Manages credential validation, bcrypt hashing, and Prisma user synchronization. |
