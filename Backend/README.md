# PocketJob backend

From `Backend`, run `npm ci`. Set `DATABASE_URL` and `AUTH_JWT_SECRET` in the environment or in the ignored `.env.local` file. Generate a signing secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Use a different secret per environment. Local MySQL 8 instances using `caching_sha2_password` work automatically. For a trusted remote non-TLS MySQL 8 instance, set `DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL=true`; prefer TLS for remote databases.

Run `npm run db:migrate`, `npm run db:generate`, and `npm run dev`. Use `npm start` to run without watch mode. The server reads `PORT` from the environment and defaults to 3000.

The API writes JSON logs to stdout with Pino. Set `LOG_LEVEL` (for example, `debug` or `warn`) to change the minimum level; the default is `info`. Each completed request records its method, path, status, duration, and an `X-Request-Id` response header. Request bodies, query strings, and authorization headers are excluded from request logs. Unexpected server errors are logged with their stack trace and return a generic response.

`GET http://localhost:3000/api/v1/health` returns `{"status":"ok"}` when the Express process is responding. Authentication and profile routes are implemented.

## Authentication

Auth routes use `/api/v1/auth`. Send request bodies as JSON and authenticate protected requests with `Authorization: Bearer <accessToken>`.

| Method and path | Request body | Success |
| --- | --- | --- |
| `POST /register` | `name`, `email`, `password`, `role` (`FINDER` or `RECRUITER`) | `201` with `{ user, message }`; sends a six-digit verification code |
| `POST /email-verification/verify` | `email`, `code` | `200` after confirming the address |
| `POST /email-verification/resend` | `email` | `202` with the same message for eligible and ineligible addresses |
| `POST /login` | `email`, `password` | `200` with `{ accessToken, tokenType, expiresIn, user }` |
| `GET /session` | Bearer token | `200` with `{ user }` |
| `POST /logout` | Bearer token | `204` after revoking the current session |
| `POST /password/change` | Bearer token, `currentPassword`, `newPassword` | `204` after revoking all sessions |
| `POST /password/forgot` | `email` | `202` with the same message for known and unknown addresses |
| `POST /password/reset` | `token`, `newPassword` | `204` after consuming the token and revoking all sessions |

Access tokens expire after 15 minutes. Protected routes verify the JWT and look up the active session and current role in MySQL. The session endpoint and sign-in return the account ID, name, email, and role. New accounts must verify their email before signing in. Set `RESEND_API_KEY` and optionally `RESEND_FROM_EMAIL` for verification delivery. Verification codes expire after 10 minutes and allow five attempts.

Set `AUTH_SMTP_URL`, `AUTH_MAIL_FROM`, and `FRONTEND_URL` to enable password reset delivery. Use a TLS-enabled SMTP service and an HTTPS frontend origin in production. Reset links expire after 15 minutes and use `/reset-password#token=...` so the frontend can send the token to the reset endpoint. Login, registration, verification, and password endpoints are rate limited per IP per API process.

## Profiles

All routes below use `/api/v1/profiles` and require a finder or recruiter Bearer token.

| Route | Behavior |
| --- | --- |
| `GET /me` | Returns `{ profile }` with account details, editable fields, and current CV metadata (null until uploaded). |
| `PATCH /me` | Accepts a partial JSON object and returns the updated profile. Omitted fields keep their values. |
| `GET /:userId` | Returns the member's ID, name, role, join date, avatar, and bio. Finders also expose availability, and recruiters expose the count of recruiting posts. Contact details and CVs are private. |
| `PUT /me/cv` | Upload one multipart file in field `cv`. Returns `{ cv: { name, type } }`. PDF, UTF-8 TXT, and DOCX files up to 16 MB (16,000,000 bytes) are supported. |
| `GET /me/cv` | Downloads the current CV as an attachment, or returns HTTP 404 if absent. |
| `DELETE /me/cv` | Removes the current CV and returns HTTP 204. Application snapshots keep their original file. |

Editable fields are `name`, `email`, `age`, `phone`, `gender`, `bio`, `avatar`, and finder-only `availableToHire`. Use JSON null to clear an optional demographic field, bio, or avatar. Gender choices are `female`, `male`, `non-binary`, and `prefer-not`. Finder avatars are `school`, `face`, `coffee`, `menu_book`, and `pets`. Recruiter avatars are `storefront`, `business`, `local_cafe`, and `restaurant`.

Changing the account email invalidates active sessions and pending password resets, clears the verified state, and sends a new verification code to the new address. The response includes `verificationEmailSent`; when false, the address changed but code delivery failed, and the user can use the verification page's resend action. Verify the new address before signing in. Duplicate emails return HTTP 409 and roll back the entire edit.

MySQL stores each upload in `cv_files`. A profile points to its current file through `cvFileId`. When creating an application, copy the current CV into a separate file row and store its ID in `cvSnapshotFileId` while holding the finder's user row lock. Replacing or deleting the current CV leaves application snapshots intact.

When upgrading an installation with filesystem CVs, stop the old API, run `npm run db:migrate` and `npm run db:generate`, then run `npm run db:import-cvs` before starting the new API. The importer uses the old `CV_STORAGE_DIR` (default `Backend/storage/cvs`), can resume after a failure, and preserves the source files. Configure MySQL's `max_allowed_packet` above the upload limit with room for query and protocol overhead.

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

## Applications

All application routes require a Bearer token. Finders submit one application per recruiting post; the application records the finder's current CV file as a snapshot, so later CV changes do not affect the recruiter's copy. A CV is optional, but a recruiter receives HTTP 404 from the CV endpoint when none was submitted.

| Method and path | Role | Behavior |
| --- | --- | --- |
| `POST /job-posts/:jobPostId/applications` | Finder | Creates an application for a recruiting post and returns HTTP 201. Duplicate applications and closed, full, or deleted posts return HTTP 409. |
| `GET /job-posts/:jobPostId/applications` | Post owner | Lists applicants with their submitted profile details and CV metadata. |
| `PATCH /applications/:applicationId/status` | Application's post owner | Sets the status to `PENDING`, `ACCEPTED`, or `REJECTED`. |
| `GET /applications/:applicationId/cv` | Application's post owner | Downloads the CV snapshot as an attachment. |

`GET /applications/:applicationId` lets the finder view their own application status and basic post details, including after the post is deleted.

## Job search and moderation

`GET /api/v1/job-posts` accepts `q` (title, description, or location), `status` (`RECRUITING` or `FULL`), and optional `page` and `limit` query parameters. It returns `{ posts, page, hasMore }`. Pages default to 20 posts and cannot exceed 100 posts.

Finders and recruiters can submit `POST /api/v1/reports` with a `reason` and either `reportedJobPostId` or `reportedUserId`. Admins can list and open reports at `/api/v1/admin/reports` and submit `POST /api/v1/admin/reports/:reportId/reviews` with `status`, `action`, and an optional `adminNote`. Use `REVIEWED` with `DELETE_POST` to remove a reported job, `REVIEWED` with `NO_ACTION` to close a reviewed report, or `DISMISSED` with `NO_ACTION` to dismiss it.

To run the integration tests, configure `.env.local` for a local test database and run these commands from `Backend`:

```powershell
npm run db:migrate -- --config prisma7.config.ts
npm run db:generate -- --config prisma7.config.ts
node --env-file=.env.local --test test/modules.test.js
```

The tests create verified accounts for the relevant roles, sign in through the normal API, and clean up their fixtures.

Resolved reports can receive further admin notes through the review endpoint with the current status, `action: "OTHER"`, and a nonempty `adminNote`. Earlier reviews remain in the history. Post deletion cannot be repeated through a follow-up review.

## Notifications

Both finders and recruiters can access only their own notifications. Notifications are server-created by feature modules; there is no public endpoint to create or delete them.

The backend creates notifications when a finder applies, a recruiter changes an application status, and an admin resolves a report. These writes share the transaction with the triggering change.
New notifications include `targetPath`, an internal frontend route to the associated post, application, or report. Older notifications have a null target and can use the relevant overview page.

| Method and path | Behavior |
| --- | --- |
| `GET /notifications` | Accepts optional `page` and `limit` (default 20, maximum 100). Returns `{ notifications, page, hasMore }`, newest first. Each item has `id`, `type`, `title`, `message`, `targetPath`, `isRead`, and `createdAt`. |
| `GET /notifications/unread-count` | Returns `{ unreadCount }` for the navigation badge. |
| `PATCH /notifications/read-all` | Marks every unread notification for the current user as read and returns `{ updatedCount }`. |
| `PATCH /notifications/:notificationId/read` | Marks the current user's notification as read and returns it; another user's ID returns HTTP 404. |
