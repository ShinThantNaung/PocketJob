import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'

function MaterialIcon({ name }) {
  return <span className="material-symbols-outlined app-icon" aria-hidden="true">{name}</span>
}

function Workmark() {
  return <span className="app-workmark" aria-hidden="true"><MaterialIcon name="work" /></span>
}

export default function AppLayout({ session, onSignOut }) {
  const navigate = useNavigate()
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [theme, setTheme] = useState(() => window.localStorage.getItem('pocketjob-theme') === 'light' ? 'light' : 'dark')
  const role = session?.role
  const initials = session?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2) ?? 'PJ'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#F8F9FC' : '#11131B')
    window.localStorage.setItem('pocketjob-theme', theme)
  }, [theme])

  async function confirmLogOut() {
    setIsLoggingOut(true)
    try {
      await onSignOut?.()
    } finally {
      setIsLogoutDialogOpen(false)
      setIsLoggingOut(false)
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
              <button
                className="theme-toggle"
                type="button"
                role="switch"
                aria-label="Dark mode"
                aria-checked={theme === 'dark'}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                onClick={() => setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')}
              >
                <MaterialIcon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} />
              </button>
              <Link to="/profile" className="app-user" aria-label="Open your profile">
                <span className="app-avatar" aria-hidden="true">{initials}</span>
                <span>{session.name}</span>
              </Link>
              <button className="app-logout" type="button" onClick={() => setIsLogoutDialogOpen(true)}><MaterialIcon name="logout" />Log out</button>
            </div>
          )}
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      {isLogoutDialogOpen && <div className="logout-dialog-backdrop" role="presentation">
        <section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-dialog-title" aria-describedby="logout-dialog-description">
          <span className="material-symbols-outlined logout-dialog-icon" aria-hidden="true">logout</span>
          <h2 id="logout-dialog-title">Log out of PocketJob?</h2>
          <p id="logout-dialog-description">You will need to sign in again to access your account.</p>
          <div className="logout-dialog-actions">
            <button type="button" className="button-secondary" disabled={isLoggingOut} onClick={() => setIsLogoutDialogOpen(false)}>Cancel</button>
            <button type="button" className="app-logout" disabled={isLoggingOut} onClick={confirmLogOut}>{isLoggingOut ? 'Logging out…' : 'Log out'}</button>
          </div>
        </section>
      </div>}
    </>
  )
}
