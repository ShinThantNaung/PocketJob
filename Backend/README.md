# PocketJob backend

From `Backend`, run `npm ci`. Set `DATABASE_URL` and `AUTH_JWT_SECRET` in the environment or in the ignored `.env.local` file. Generate a signing secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Use a different secret per environment.

Run `npm run db:migrate`, `npm run db:generate`, and `npm run dev`. Use `npm start` to run without watch mode. The server reads `PORT` from the environment and defaults to 3000.

`GET http://localhost:3000/api/v1/health` returns `{"status":"ok"}` when the Express process is responding. The authentication routes are implemented. Other feature routes check the token and role before returning HTTP 501.

## Authentication

Auth routes use `/api/v1/auth`. Send request bodies as JSON and authenticate protected requests with `Authorization: Bearer <accessToken>`.

| Method and path | Request body | Success |
| --- | --- | --- |
| `POST /register` | `name`, `email`, `password`, `role` (`FINDER` or `RECRUITER`) | `201` with `{ user }` |
| `POST /login` | `email`, `password` | `200` with `{ accessToken, tokenType, expiresIn, user }` |
| `GET /session` | Bearer token | `200` with `{ user }` |
| `POST /logout` | Bearer token | `204` after revoking the current session |
| `POST /password/change` | Bearer token, `currentPassword`, `newPassword` | `204` after revoking all sessions |
| `POST /password/forgot` | `email` | `202` with the same message for known and unknown addresses |
| `POST /password/reset` | `token`, `newPassword` | `204` after consuming the token and revoking all sessions |

Access tokens expire after 15 minutes. Protected routes verify the JWT and look up the active session and current role in MySQL. The session endpoint and sign-in return the account ID, name, email, and role.

Set `AUTH_SMTP_URL`, `AUTH_MAIL_FROM`, and `FRONTEND_URL` to enable password reset delivery. Use a TLS-enabled SMTP service and an HTTPS frontend origin in production. Reset links expire after 15 minutes and use `/reset-password#token=...` so the frontend can send the token to the reset endpoint. The frontend reset form still needs to be implemented. Login, registration, and password endpoints are rate limited per IP per API process.

## Module boundaries

`src/server.js` starts the server, `src/app.js` configures Express, and `src/routes.js` mounts feature routers under `/api/v1`. Each module currently contains its route file. Add controllers, services, and request validation beside that file as features are implemented. Put middleware shared across features in `src/shared` and keep Prisma models and migrations in `prisma`.

| Module | Routes under `/api/v1` | Responsibility |
| --- | --- | --- |
| `auth` | `/auth` | Register finders and recruiters, sign in, check and revoke sessions, and change or reset passwords. Admin accounts cannot self-register. |
| `profiles` | `/profiles` | Edit your own profile and avatar, manage CV files (PDF, TXT, DOCX), set finder availability, and view the profile details shown in job post popups. |
| `job-posts` | `/job-posts` | Shared feed, search by title, location or description, and job details. Recruiters publish and manage their own posts, schedules, vacancies, and status. |
| `applications` | `/job-posts/:jobPostId/applications`, `/applications` | Finders apply once to recruiting posts. The post owner can list applicants, access the CV snapshot submitted with an application, and accept or reject applications. |
| `notifications` | `/notifications` | List your notifications, get the unread badge count, and mark one or all as read. Both roles use the same routes. |
| `reports` | `/reports` | Submit a report about exactly one user or one job post. |
| `admin` | `/admin/reports` | Admins review and dismiss reports and can remove reported job posts. This workflow is specified in the PRD. |

When implementing these routes, require an active session for feature access outside registration, sign-in, and the forgot/reset password flow. Enforce role and resource ownership on the server before returning data or making changes, including when serving CV files. Use the Prisma status values for jobs (`RECRUITING`, `FULL`, `DELETED`) and applications (`PENDING`, `ACCEPTED`, `REJECTED`).

## HTTP errors

Use `validateRequest({ body, params, query })` from `src/shared/validate-request.js` with a Zod schema for each input the route consumes. For example, `validateRequest({ query: z.object({ page: z.coerce.number().int().positive().default(1) }) })` makes the parsed page number available as `req.validated.query.page`. Async refinements and transforms are supported. On failure the API returns HTTP 400 with an `error` message and an `issues` array. Each issue includes its field path (such as `["body", "email"]`) and a public message. Keep submitted passwords and tokens out of custom error messages.

Import `HttpException` from `src/shared/http-exception.js` and throw it from a route or service for an expected failure. For example, `throw new HttpException(409, 'You already applied to this job')` sends HTTP 409 with `{"error":"You already applied to this job"}`. The message is visible to API callers. Omit it to use the standard status message.

The shared handler runs after the routes and handles synchronous throws and rejected Express route handlers. Unexpected exceptions return a generic HTTP 500 response.
