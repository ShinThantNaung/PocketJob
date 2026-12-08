# PocketJob backend

From `Backend`, run `npm ci` and then `npm run dev`. Use `npm start` to run without watch mode. The server reads `PORT` from the environment and defaults to 3000.

`GET http://localhost:3000/api/v1/health` returns `{"status":"ok"}` when the Express process is responding. Feature routes are registered and return HTTP 501 until their handlers are implemented.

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

Import `HttpException` from `src/shared/http-exception.js` and throw it from a route or service for an expected failure. For example, `throw new HttpException(409, 'You already applied to this job')` sends HTTP 409 with `{"error":"You already applied to this job"}`. The message is visible to API callers. Omit it to use the standard status message.

The shared handler runs after the routes and handles synchronous throws and rejected Express route handlers. Unexpected exceptions return a generic HTTP 500 response.
