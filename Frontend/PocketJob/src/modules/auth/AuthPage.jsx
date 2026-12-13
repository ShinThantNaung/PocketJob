import { useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'

const EMAIL_PLACEHOLDER = 'maya.lin@university.edu'

function MaterialIcon({ name }) {
  return <span className="material-symbols-outlined" aria-hidden="true">{name}</span>
}

function Workmark() {
  return (
    <span className="auth-workmark" aria-hidden="true">
      <MaterialIcon name="work" />
    </span>
  )
}

function PasswordField({ id, label = 'Password', placeholder = 'Enter your password', autoComplete = 'current-password', showLabel = true }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="auth-field">
      {showLabel && <label htmlFor={id}>{label}</label>}
      <div className="auth-password-input">
        <input id={id} name={id} type={visible ? 'text' : 'password'} minLength="8" required autoComplete={autoComplete} placeholder={placeholder} />
        <button className="auth-password-toggle" type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible((value) => !value)}>
          <MaterialIcon name={visible ? 'visibility' : 'visibility_off'} />
        </button>
      </div>
    </div>
  )
}

function Notice({ children, type = 'info' }) {
  return <div className={`auth-notice auth-notice--${type}`} role="status" aria-live="polite"><span><MaterialIcon name={type === 'success' ? 'check_circle' : 'info'} /></span><p>{children}</p></div>
}

function FormButton({ children }) {
  return <button className="auth-submit" type="submit">{children}</button>
}

function SignIn({ onSubmit }) {
  return <>
    <div className="auth-heading"><h1 id="auth-title">Welcome back</h1><p>Sign in with your email and password to access PocketJob.</p></div>
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field"><label htmlFor="login-email">Email address</label><input id="login-email" name="email" type="email" autoComplete="email" required placeholder={EMAIL_PLACEHOLDER} /></div>
      <div className="auth-field"><div className="auth-label-row"><span>Password</span><Link to="/forgot-password">Forgot password?</Link></div><PasswordField id="login-password" showLabel={false} /></div>
      <FormButton>Sign in to PocketJob</FormButton>
    </form>
    <aside className="auth-demo" aria-label="Demo accounts">
      <strong>Demo access</strong>
      <span><b>Finder:</b> finder@pocketjob.demo</span>
      <span><b>Recruiter:</b> recruiter@pocketjob.demo</span>
      <small>Demo password: PocketJobDemo123!</small>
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
    <p className="auth-switch">Already registered? <Link to="/verify-email">Verify your email</Link></p>
  </>
}

function VerifyEmail({ onSubmit, onResend, email }) {
  const [address, setAddress] = useState(email ?? '')
  return <>
    <div className="auth-heading auth-heading--with-icon"><span className="auth-heading-icon"><MaterialIcon name="mark_email_read" /></span><h1 id="auth-title">Verify your email</h1><p>Enter the six-digit code we sent to finish creating your PocketJob account.</p></div>
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field"><label htmlFor="verification-email">Email address</label><input id="verification-email" name="email" type="email" autoComplete="email" required value={address} onChange={(event) => setAddress(event.target.value)} placeholder={EMAIL_PLACEHOLDER} /></div>
      <div className="auth-field"><label htmlFor="verification-code">Verification code</label><input id="verification-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" required placeholder="123456" /></div>
      <FormButton>Verify email</FormButton>
    </form>
    <p className="auth-switch">Did not receive a code? <button type="button" className="auth-link-button" onClick={() => onResend(address)}>Resend code</button></p>
    <p className="auth-back"><Link to="/login"><MaterialIcon name="arrow_back" />Back to sign in</Link></p>
  </>
}

function ForgotPassword({ onSubmit }) {
  return <>
    <div className="auth-heading auth-heading--with-icon"><span className="auth-heading-icon"><MaterialIcon name="lock_reset" /></span><h1 id="auth-title">Reset your password</h1><p>Enter the email address linked to your PocketJob account and we will send a password reset link.</p></div>
    <form className="auth-form" onSubmit={onSubmit}><div className="auth-field"><label htmlFor="reset-email">Email address</label><input id="reset-email" name="email" type="email" autoComplete="email" required placeholder={EMAIL_PLACEHOLDER} /></div><FormButton>Send reset link</FormButton></form>
    <p className="auth-back"><Link to="/login"><MaterialIcon name="arrow_back" />Back to sign in</Link></p>
  </>
}

function NewPassword({ changePassword, onSubmit }) {
  return <>
    <div className="auth-heading auth-heading--with-icon"><span className="auth-heading-icon"><MaterialIcon name="key" /></span><h1 id="auth-title">{changePassword ? 'Change your password' : 'Choose a new password'}</h1><p>{changePassword ? 'Use a strong password that you do not use elsewhere.' : 'Your new password must be at least 8 characters long.'}</p></div>
    <form className="auth-form" onSubmit={onSubmit}>
      {changePassword && <PasswordField id="current-password" label="Current password" />}
      <PasswordField id="new-password" label="New password" placeholder="At least 8 characters" autoComplete="new-password" />
      <PasswordField id="confirm-password" label="Confirm new password" placeholder="Repeat your new password" autoComplete="new-password" />
      <FormButton>{changePassword ? 'Update password' : 'Reset password'}</FormButton>
    </form>
    {!changePassword && <p className="auth-back"><Link to="/login"><MaterialIcon name="arrow_back" />Back to sign in</Link></p>}
  </>
}

export default function AuthPage({ onSignIn, onRegister }) {
  const { pathname, state: locationState } = useLocation()
  const navigate = useNavigate()
  const [notice, setNotice] = useState(null)
  const accessToken = useAuthStore((state) => state.session?.accessToken)
  const isRegister = pathname === '/register'
  const isForgot = pathname === '/forgot-password'
  const isReset = pathname === '/reset-password'
  const isChange = pathname === '/change-password'
  const isVerify = pathname === '/verify-email'

  async function resendVerification(email) {
    setNotice(null)
    try {
      const response = await api.resendEmailVerification(email)
      setNotice({ type: 'success', message: response.message })
    } catch (error) {
      setNotice({ type: 'error', message: error.message ?? 'Unable to resend the verification code.' })
    }
  }

  async function submit(event) {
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
    setNotice(null)
    try {
      if (isRegister) {
        const role = form.querySelector('input[type="radio"]:checked')?.value
        await onRegister?.({ name: form.elements.name.value, email: form.elements.email.value, password: form.elements['register-password'].value, role })
        navigate('/verify-email', { state: { email: form.elements.email.value } })
        setNotice({ type: 'success', message: 'Your account was created. Enter the verification code we sent you.' })
      } else if (isVerify) {
        await api.verifyEmail(form.elements.email.value, form.elements.code.value)
        navigate('/login', { state: { emailVerified: true } })
      } else if (isForgot) {
        const response = await api.forgotPassword(form.elements.email.value)
        setNotice({ type: 'success', message: response.message })
      } else if (isReset) {
        const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
          ?? new URLSearchParams(window.location.search).get('token')
        if (!token) throw new Error('A valid password reset token is required')
        await api.resetPassword(token, form.elements['new-password'].value)
        setNotice({ type: 'success', message: 'Your password was reset. You can now sign in.' })
      } else if (isChange) {
        if (!accessToken) throw new Error('Your session has expired. Please sign in again.')
        await api.changePassword(accessToken, form.elements['current-password'].value, form.elements['new-password'].value)
        setNotice({ type: 'success', message: 'Your password was updated.' })
      } else {
        await onSignIn?.(form.elements.email.value, form.elements['login-password'].value)
        navigate('/', { replace: true })
      }
    } catch (error) {
      setNotice({ type: 'error', message: error.message ?? 'Unable to complete that request.' })
    }
  }

  return <div className="auth-page">
    <header className="auth-brand"><Link to="/login" aria-label="PocketJob home"><Workmark /><span>PocketJob</span></Link></header>
    <main className="auth-main"><section className="auth-card" aria-labelledby="auth-title">
      {isRegister ? <Register onSubmit={submit} /> : isVerify ? <VerifyEmail onSubmit={submit} onResend={resendVerification} email={locationState?.email} /> : isForgot ? <ForgotPassword onSubmit={submit} /> : (isReset || isChange) ? <NewPassword changePassword={isChange} onSubmit={submit} /> : <SignIn onSubmit={submit} />}
      {notice && <Notice type={notice.type}>{notice.message}</Notice>}
      {!notice && pathname === '/verify-email' && locationState?.emailChanged && <Notice type={locationState.verificationEmailSent ? 'success' : 'error'}>{locationState.verificationEmailSent
        ? 'Email updated. Enter the verification code sent to your new address.'
        : 'Email updated, but the verification code could not be sent. Use Resend code to try again.'}</Notice>}
      {!notice && pathname === '/login' && locationState?.emailVerified && <Notice type="success">Email verified. You can now sign in.</Notice>}
    </section></main>
    <footer className="auth-footer"><p>{isForgot || isReset ? 'Need help? Contact your campus or local PocketJob administrator.' : 'PocketJob connects part-time job finders and local recruiters. Sign in required to browse posts.'}</p></footer>
  </div>
}
