import { Link, NavLink, Outlet, useNavigate } from 'react-router'

function MaterialIcon({ name }) {
  return <span className="material-symbols-outlined app-icon" aria-hidden="true">{name}</span>
}

function Workmark() {
  return <span className="app-workmark" aria-hidden="true"><MaterialIcon name="work" /></span>
}

export default function AppLayout({ session, onSignOut }) {
  const navigate = useNavigate()
  const role = session?.role
  const initials = session?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) ?? 'PJ'

  async function logOut() {
    const confirmed = window.confirm('Are you sure you want to log out of PocketJob?')
    if (!confirmed) return

    try {
      await onSignOut?.()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-brand"><Workmark />PocketJob</Link>
          {role && (
            <nav aria-label="Main navigation">
              {role === 'ADMIN' ? (
                <NavLink to="/admin/reports">Reports</NavLink>
              ) : (
                <>
                  <NavLink to="/jobs" end><MaterialIcon name="dynamic_feed" />Newsfeed</NavLink>
                  {role === 'RECRUITER' && (
                    <>
                      <NavLink to="/jobs/manage"><MaterialIcon name="folder_managed" />Post management</NavLink>
                      <NavLink to="/jobs/new"><MaterialIcon name="add_box" />New Post</NavLink>
                    </>
                  )}
                  <NavLink to="/notifications"><MaterialIcon name="notifications" />Notifications</NavLink>
                  <NavLink to="/profile"><MaterialIcon name="person" />Profile</NavLink>
                </>
              )}
            </nav>
          )}
          {session && (
            <div className="app-account">
              <Link to="/profile" className="app-user" aria-label="Open your profile">
                <span className="app-avatar" aria-hidden="true">{initials}</span>
                <span>{session.name}</span>
              </Link>
              <button className="app-logout" type="button" onClick={logOut}><MaterialIcon name="logout" />Log out</button>
            </div>
          )}
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  )
}
