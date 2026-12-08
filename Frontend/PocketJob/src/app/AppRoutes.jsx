import { Link, Navigate, Route, Routes } from 'react-router'
import AdminReportsPage from '../modules/admin/AdminReportsPage.jsx'
import AuthPage from '../modules/auth/AuthPage.jsx'
import RequireSession from '../modules/auth/RequireSession.jsx'
import JobFeedPage from '../modules/job-posts/JobFeedPage.jsx'
import JobPostPage from '../modules/job-posts/JobPostPage.jsx'
import NewJobPostPage from '../modules/job-posts/NewJobPostPage.jsx'
import PostManagementPage from '../modules/job-posts/PostManagementPage.jsx'
import NotificationsPage from '../modules/notifications/NotificationsPage.jsx'
import ProfilePage from '../modules/profiles/ProfilePage.jsx'
import Page from '../shared/components/Page.jsx'
import AppLayout from './AppLayout.jsx'

export default function AppRoutes({ session }) {
  const role = session?.role
  const home = role === 'ADMIN' ? '/admin/reports' : '/jobs'

  return (
    <Routes>
      <Route index element={<Navigate to={session ? home : '/login'} replace />} />

      <Route element={<AppLayout />}>
        <Route path="login" element={<AuthPage title="Sign in" />} />
        <Route path="register" element={<AuthPage title="Create your account" />} />
        <Route path="forgot-password" element={<AuthPage title="Forgot password" />} />
        <Route path="reset-password" element={<AuthPage title="Reset your password" />} />
        <Route path="*" element={<Page title="Page not found"><Link to="/">Back to PocketJob</Link></Page>} />
      </Route>

      <Route element={<RequireSession session={session} />}>
        <Route element={<AppLayout role={role} />}>
          <Route path="change-password" element={<AuthPage title="Change password" showPublicLinks={false} />} />

          <Route element={<RequireSession session={session} roles={['FINDER', 'RECRUITER']} />}>
            <Route path="jobs" element={<JobFeedPage />} />
            <Route path="jobs/:jobPostId" element={<JobPostPage role={role} />} />
            <Route path="profile" element={<ProfilePage isOwnProfile />} />
            <Route path="profiles/:userId" element={<ProfilePage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>

          <Route element={<RequireSession session={session} roles={['RECRUITER']} />}>
            <Route path="jobs/new" element={<NewJobPostPage />} />
            <Route path="jobs/manage" element={<PostManagementPage />} />
            <Route path="jobs/manage/:jobPostId" element={<PostManagementPage />} />
          </Route>

          <Route element={<RequireSession session={session} roles={['ADMIN']} />}>
            <Route path="admin/reports" element={<AdminReportsPage title="Reports" />} />
            <Route path="admin/reports/:reportId" element={<AdminReportsPage title="Report review" />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
