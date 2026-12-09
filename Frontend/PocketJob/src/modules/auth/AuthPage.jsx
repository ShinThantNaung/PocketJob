import { useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

const EMAIL_PLACEHOLDER = 'maya.lin@university.edu'

function Workmark() {
  return (
    <span className="auth-workmark" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M9 5V3h6v2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4v2H9v-2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4Zm0 2H5v10h14V7h-4v1H9V7Zm2-2v1h2V5h-2Z" />
      </svg>
    </span>
  )
}

function PasswordField({ id, label = 'Password', placeholder = 'Enter your password', autoComplete = 'current-password' }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-password-input">
        <input id={id} name={id} type={visible ? 'text' : 'password'} minLength="8" required autoComplete={autoComplete} placeholder={placeholder} />
        <button className="auth-password-toggle" type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible((value) => !value)}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {visible ? <path d="M12 5c-5.45 0-9.27 4.34-10.52 6.03a1.66 1.66 0 0 0 0 1.94C2.73 14.66 6.55 19 12 19s9.27-4.34 10.52-6.03a1.66 1.66 0 0 0 0-1.94C21.27 9.34 17.45 5 12 5Zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" /> : <path d="m4.2 3 16.8 16.8-1.4 1.4-3.04-3.04A10.92 10.92 0 0 1 12 19C6.55 19 2.73 14.66 1.48 12.97a1.66 1.66 0 0 1 0-1.94A17.3 17.3 0 0 1 5.17 7.1L2.8 4.4 4.2 3Zm5.17 8.02 3.61 3.61a2.5 2.5 0 0 1-3.61-3.61ZM12 5c5.45 0 9.27 4.34 10.52 6.03.42.57.42 1.37 0 1.94a17.2 17.2 0 0 1-3.42 3.55l-1.43-1.43A15.1 15.1 0 0 0 20.5 12C19.32 10.43 16.12 7 12 7c-.67 0-1.31.09-1.92.24L8.43 5.59C9.57 5.2 10.76 5 12 5Zm0 2.5a4.5 4.5 0 0 1 4.49 4.2l-2.04-2.04a2.5 2.5 0 0 0-3.79-.11L9.02 7.91c.85-.27 1.78-.41 2.98-.41Z" />}
          </svg>
        </button>
      </div>
    </div>
  )
}

function Notice({ children, type = 'info' }) {
  return <div className={`auth-notice auth-notice--${type}`} role="status" aria-live="polite"><span aria-hidden="true">{type === 'success' ? '✓' : 'i'}</span><p>{children}</p></div>
}

function FormButton({ children }) {
  return <button className="auth-submit" type="submit">{children}</button>
}

function SignIn({ onSubmit }) {
  return <>
    <div className="auth-heading"><h1 id="auth-title">Welcome back</h1><p>Sign in with your email and password to access PocketJob.</p></div>
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field"><label htmlFor="login-email">Email address</label><input id="login-email" name="email" type="email" autoComplete="email" required placeholder={EMAIL_PLACEHOLDER} /></div>
      <div className="auth-field"><div className="auth-label-row"><label htmlFor="login-password">Password</label><Link to="/forgot-password">Forgot password?</Link></div><PasswordField id="login-password" /></div>
      <FormButton>Sign in to PocketJob</FormButton>
    </form>
    <aside className="auth-demo" aria-label="Demo accounts">
      <strong>Demo access</strong>
      <span><b>Finder:</b> finder@pocketjob.demo</span>
      <span><b>Recruiter:</b> recruiter@pocketjob.demo</span>
      <small>Use any password with at least 8 characters.</small>
    </aside>
    <p className="auth-switch">New to PocketJob? <Link to="/register">Create an account</Link></p>
  </>
}

function Register({ onSubmit }) {
  const roleName = useId()
  return <>
    <div className="auth-heading"><h1 id="auth-title">Create your account</h1><p>Register as a Finder to apply for shifts, or as a Recruiter to post openings.</p></div>
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field"><label htmlFor="register-name">Full name</label><input id="register-name" name="name" type="text" autoComplete="name" required placeholder="Maya Lin" /></div>
      <div className="auth-field"><label htmlFor="register-email">Email address</label><input id="register-email" name="email" type="email" autoComplete="email" required placeholder={EMAIL_PLACEHOLDER} /></div>
      <PasswordField id="register-password" placeholder="At least 8 characters" autoComplete="new-password" />
      <fieldset className="auth-role-picker"><legend>Choose your role</legend><div>
        <label className="auth-role-card"><input type="radio" name={roleName} value="FINDER" defaultChecked /><span><strong>Finder</strong><small>Find &amp; apply</small></span></label>
        <label className="auth-role-card"><input type="radio" name={roleName} value="RECRUITER" /><span><strong>Recruiter</strong><small>Post &amp; hire</small></span></label>
      </div></fieldset>
      <FormButton>Create PocketJob account</FormButton>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
  </>
}

function ForgotPassword({ onSubmit }) {
  return <>
    <div className="auth-heading auth-heading--with-icon"><span className="auth-heading-icon" aria-hidden="true">↻</span><h1 id="auth-title">Reset your password</h1><p>Enter the email address linked to your PocketJob account and we will send a password reset link.</p></div>
    <form className="auth-form" onSubmit={onSubmit}><div className="auth-field"><label htmlFor="reset-email">Email address</label><input id="reset-email" name="email" type="email" autoComplete="email" required placeholder={EMAIL_PLACEHOLDER} /></div><FormButton>Send reset link</FormButton></form>
    <p className="auth-back"><Link to="/login">← Back to sign in</Link></p>
  </>
}

function NewPassword({ changePassword, onSubmit }) {
  return <>
    <div className="auth-heading auth-heading--with-icon"><span className="auth-heading-icon" aria-hidden="true">⌁</span><h1 id="auth-title">{changePassword ? 'Change your password' : 'Choose a new password'}</h1><p>{changePassword ? 'Use a strong password that you do not use elsewhere.' : 'Your new password must be at least 8 characters long.'}</p></div>
    <form className="auth-form" onSubmit={onSubmit}>
      {changePassword && <PasswordField id="current-password" label="Current password" />}
      <PasswordField id="new-password" label="New password" placeholder="At least 8 characters" autoComplete="new-password" />
      <PasswordField id="confirm-password" label="Confirm new password" placeholder="Repeat your new password" autoComplete="new-password" />
      <FormButton>{changePassword ? 'Update password' : 'Reset password'}</FormButton>
    </form>
    {!changePassword && <p className="auth-back"><Link to="/login">← Back to sign in</Link></p>}
  </>
}

export default function AuthPage({ onSignIn }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [notice, setNotice] = useState(null)
  const isRegister = pathname === '/register'
  const isForgot = pathname === '/forgot-password'
  const isReset = pathname === '/reset-password'
  const isChange = pathname === '/change-password'

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (isReset || isChange) {
      const newPassword = form.elements['new-password']?.value
      const confirmation = form.elements['confirm-password']?.value
      if (newPassword !== confirmation) {
        setNotice({ type: 'error', message: 'The new password and confirmation must match.' })
        return
      }
    }
    if (!isRegister && !isForgot && !isReset && !isChange) {
      const session = onSignIn?.(form.elements.email.value)
      if (session) {
        navigate('/jobs', { replace: true })
        return
      }
      setNotice({ type: 'error', message: 'Use one of the demo email addresses shown below while the authentication API is unavailable.' })
      return
    }

    const messages = {
      login: 'Sign-in is ready to connect once the authentication API is available.',
      register: 'Your account details are ready. Registration will be enabled when the authentication API is connected.',
      forgot: 'Your reset request is ready. Email delivery will be enabled when the authentication API is connected.',
      reset: 'Your new password is valid. Reset submission will be enabled when the authentication API is connected.',
      change: 'Your new password is valid. Updating it will be enabled when the authentication API is connected.',
    }
    const key = isRegister ? 'register' : isForgot ? 'forgot' : isReset ? 'reset' : isChange ? 'change' : 'login'
    setNotice({ type: 'info', message: messages[key] })
  }

  return <div className="auth-page">
    <header className="auth-brand"><Link to="/login" aria-label="PocketJob home"><Workmark /><span>PocketJob</span></Link></header>
    <main className="auth-main"><section className="auth-card" aria-labelledby="auth-title">
      {isRegister ? <Register onSubmit={submit} /> : isForgot ? <ForgotPassword onSubmit={submit} /> : (isReset || isChange) ? <NewPassword changePassword={isChange} onSubmit={submit} /> : <SignIn onSubmit={submit} />}
      {notice && <Notice type={notice.type}>{notice.message}</Notice>}
    </section></main>
    <footer className="auth-footer"><p>{isForgot || isReset ? 'Need help? Contact your campus or local PocketJob administrator.' : 'PocketJob connects part-time job finders and local recruiters. Sign in required to browse posts.'}</p></footer>
  </div>
}
