import { Link, Navigate, Route, Routes } from 'react-router'
import AdminReportsPage from '../modules/admin/AdminReportsPage.jsx'
import MyApplicationPage from '../modules/applications/MyApplicationPage.jsx'
import AuthPage from '../modules/auth/AuthPage.jsx'
import RequireSession from '../modules/auth/RequireSession.jsx'
import JobFeedPage from '../modules/job-posts/JobFeedPage.jsx'
import JobPostPage from '../modules/job-posts/JobPostPage.jsx'
import NewJobPostPage from '../modules/job-posts/NewJobPostPage.jsx'
import PostManagementPage from '../modules/job-posts/PostManagementPage.jsx'
import NotificationsPage from '../modules/notifications/NotificationsPage.jsx'
import MyReportsPage from '../modules/reports/MyReportsPage.jsx'
import ProfilePage from '../modules/profiles/ProfilePage.jsx'
import Page from '../shared/components/Page.jsx'
import AppLayout from './AppLayout.jsx'

export default function AppRoutes({ session, onSignIn, onRegister, onSignOut }) {
  const role = session?.role
  const home = role === 'ADMIN' ? '/admin/reports' : '/jobs'

  return (
    <Routes>
      <Route index element={<Navigate to={session ? home : '/login'} replace />} />

      <Route path="login" element={<AuthPage onSignIn={onSignIn} onRegister={onRegister} />} />
      <Route path="register" element={<AuthPage onSignIn={onSignIn} onRegister={onRegister} />} />
      <Route path="verify-email" element={<AuthPage onSignIn={onSignIn} onRegister={onRegister} />} />
      <Route path="forgot-password" element={<AuthPage onSignIn={onSignIn} onRegister={onRegister} />} />
      <Route path="reset-password" element={<AuthPage onSignIn={onSignIn} onRegister={onRegister} />} />

      <Route element={<AppLayout />}>
        <Route path="*" element={<Page title="Page not found"><Link to="/">Back to PocketJob</Link></Page>} />
      </Route>

      <Route element={<RequireSession session={session} />}>
        <Route element={<AppLayout session={session} onSignOut={onSignOut} />}>
          <Route path="change-password" element={<AuthPage onSignIn={onSignIn} onRegister={onRegister} />} />

          <Route element={<RequireSession session={session} roles={['FINDER', 'RECRUITER']} />}>
            <Route path="jobs" element={<JobFeedPage role={role} />} />
            <Route path="jobs/:jobPostId" element={<JobPostPage role={role} />} />
            <Route path="profile" element={<ProfilePage isOwnProfile />} />
            <Route path="profiles/:userId" element={<ProfilePage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="reports" element={<MyReportsPage />} />
            <Route path="reports/:reportId" element={<MyReportsPage />} />
          </Route>

          <Route element={<RequireSession session={session} roles={['FINDER']} />}>
            <Route path="applications/:applicationId" element={<MyApplicationPage />} />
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
