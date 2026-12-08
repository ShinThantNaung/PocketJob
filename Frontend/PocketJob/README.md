# PocketJob frontend

From `Frontend/PocketJob`, run `npm ci` and `npm run dev`. Run `npm run lint` and `npm run build` to check the scaffold.

`src/App.jsx` starts the browser router, `src/app/AppRoutes.jsx` defines the route tree, and `src/app/AppLayout.jsx` provides shared navigation. Each module owns its screens and feature-specific components. Put UI used across unrelated features in `src/shared`.

| Module | Screens or actions | Intended access |
| --- | --- | --- |
| `auth` | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/change-password` | Public account screens. Password changes require sign-in. |
| `job-posts` | `/jobs`, `/jobs/:jobPostId`, `/jobs/new`, `/jobs/manage`, `/jobs/manage/:jobPostId` | Finder and recruiter share the feed and details. Only recruiters can create and manage posts. |
| `applications` | Apply from a job detail. Review applicants and view their CV from post management. | Finder applies. The recruiter who owns the post reviews applications. |
| `profiles` | `/profile`, `/profiles/:userId` | Finder and recruiter profile screens. CV and availability controls belong in the profile module. |
| `notifications` | `/notifications` | Finder and recruiter inbox with read and unread states. |
| `reports` | Report a post from job details or a user from their profile or applicant review. | Finder and recruiter reporting actions. |
| `admin` | `/admin/reports`, `/admin/reports/:reportId` | Admin report queue and review. |

The screens and action controls are placeholders. `App` defaults to a signed-out session, so the root URL and protected routes lead to `/login`. When backend authentication is implemented, supply the server-confirmed session role (`FINDER`, `RECRUITER`, or `ADMIN`). The frontend uses the role for navigation and route visibility. The backend must enforce authentication, ownership, and access to resources, including CVs.

The route names follow the workflows in the repository PRD and Stitch mockups. Configure the production host to serve `index.html` for frontend routes so direct links and refreshes work.
