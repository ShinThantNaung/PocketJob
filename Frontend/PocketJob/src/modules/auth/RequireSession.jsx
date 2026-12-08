import { Link, Navigate, Outlet } from 'react-router'
import Page from '../../shared/components/Page.jsx'

export default function RequireSession({ session, roles }) {
  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (roles && !roles.includes(session.role)) {
    return (
      <Page title="Access denied">
        <Link to="/">Back to PocketJob</Link>
      </Page>
    )
  }

  return <Outlet />
}
