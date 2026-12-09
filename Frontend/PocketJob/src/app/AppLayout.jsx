import { Link, NavLink, Outlet, useNavigate } from 'react-router'

export default function AppLayout({ session, onSignOut }) {
  const navigate = useNavigate()
  const role = session?.role
  const initials = session?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) ?? 'PJ'

  function logOut() {
    onSignOut?.()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-brand"><span aria-hidden="true">▣</span> PocketJob</Link>
          {role && (
            <nav aria-label="Main navigation">
              {role === 'ADMIN' ? (
                <NavLink to="/admin/reports">Reports</NavLink>
              ) : (
                <>
                  <NavLink to="/jobs" end>Newsfeed</NavLink>
                  {role === 'RECRUITER' && (
                    <>
                      <NavLink to="/jobs/new">New hiring post</NavLink>
                      <NavLink to="/jobs/manage">Post management</NavLink>
                    </>
                  )}
                  <NavLink to="/notifications">Notifications</NavLink>
                  <NavLink to="/profile">Profile</NavLink>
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
              <button className="app-logout" type="button" onClick={logOut}>Log out</button>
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
