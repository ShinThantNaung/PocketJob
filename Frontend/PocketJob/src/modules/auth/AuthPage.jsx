import { NavLink } from 'react-router'
import Page from '../../shared/components/Page.jsx'

export default function AuthPage({ title, showPublicLinks = true }) {
  return (
    <Page title={title} description="Account features are under development.">
      {showPublicLinks && (
        <nav aria-label="Account">
          <NavLink to="/login">Sign in</NavLink>
          <NavLink to="/register">Create account</NavLink>
          <NavLink to="/forgot-password">Forgot password</NavLink>
        </nav>
      )}
    </Page>
  )
}
