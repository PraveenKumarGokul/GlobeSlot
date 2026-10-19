# Shnoor Intern Backend

A small Express backend with Prisma, Neon PostgreSQL, and email/password account registration and login.

## Run the backend

1. Install packages with `npm install`.
2. Set `DATABASE_URL` and optionally `PORT` in the root `.env` file. Use `.env.example` as a template.
3. Generate Prisma Client with `npm run prisma:generate`.
4. Apply the Prisma schema to the database with `npm run prisma:push`.
5. Start the server with `npm start`, or use `npm run dev` while developing.

The API runs on port `3000` by default.

## API endpoints

Registration and login remain available. Both return the user's public fields only; neither issues a JWT or creates a session.

### `POST /api/auth/register`

Request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "a-secure-password"
}
```

Creates an account and returns HTTP `201` with the public user fields. The password is stored as a bcrypt hash and is never included in the response.

### `POST /api/auth/login`

Request:

```json
{
  "email": "ada@example.com",
  "password": "a-secure-password"
}
```

Checks the password and returns HTTP `200` with the public user fields.

Successful registration and login responses have this shape:

```json
{
  "id": 1,
  "name": "Ada Lovelace",
  "email": "ada@example.com"
}
```

### `GET /api/health`

Returns `{ "status": "ok" }` when the API is responding.

## File guide

### Root files

| File | Purpose |
| --- | --- |
| `.env` | Local environment values, including the database URL. Keep this file private. |
| `.env.example` | Safe template showing the environment variables the backend needs. |
| `.gitignore` | Keeps local environment files and generated Prisma Client out of version control. |
| `package.json` | Project metadata, dependencies, and npm commands. |
| `package-lock.json` | Locks dependency versions so installs are repeatable. |
| `README.md` | Setup instructions, endpoint examples, and this file guide. |

### Application files

| File | Purpose |
| --- | --- |
| `src/app.js` | Configures Express, security headers, CORS, JSON parsing, routes, and error responses. |
| `src/server.js` | Connects Prisma, starts the HTTP server, and disconnects cleanly during shutdown. |
| `src/config/env.js` | Loads `.env` and validates the database URL and port. |
| `src/lib/prisma.js` | Creates and exports the shared Prisma Client with the PostgreSQL adapter. |
| `src/db-check.js` | Connects to the database and exits; useful for checking the database connection. |
| `src/routes/index.js` | Registers the health check and authentication routes. |
| `src/middlewares/error.middleware.js` | Converts validation, duplicate-email, and unexpected errors into HTTP responses. |
| `src/modules/auth/auth.routes.js` | Maps authentication URLs to their controller functions. |
| `src/modules/auth/auth.controller.js` | Handles HTTP requests and sends authentication responses. |
| `src/modules/auth/auth.service.js` | Validates credentials, hashes and checks passwords, and accesses users through Prisma. |
