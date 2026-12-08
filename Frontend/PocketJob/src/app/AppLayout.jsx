import { Link, NavLink, Outlet } from 'react-router'

export default function AppLayout({ role }) {
  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-brand">PocketJob</Link>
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
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  )
}
