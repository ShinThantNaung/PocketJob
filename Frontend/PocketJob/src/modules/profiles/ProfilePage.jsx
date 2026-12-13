import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, saveDownload } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import Page from '../../shared/components/Page.jsx'
import ReportAction from '../reports/ReportAction.jsx'

const avatars = {
  FINDER: { school: 'School', face: 'Face', coffee: 'Coffee', menu_book: 'Book', pets: 'Paw' },
  RECRUITER: { storefront: 'Storefront', business: 'Business', local_cafe: 'Cafe', restaurant: 'Restaurant' },
}

export default function ProfilePage({ isOwnProfile = false }) {
  const { userId } = useParams()
  const token = useAuthStore((state) => state.session?.accessToken)
  const [result, setResult] = useState(null)
  const key = isOwnProfile ? 'me' : userId

  useEffect(() => {
    let active = true
    const request = isOwnProfile ? api.getProfile(token) : api.getPublicProfile(token, userId)
    request.then(({ profile }) => {
      if (active) setResult({ key, profile })
    }).catch((error) => {
      if (active) setResult({ key, error: error.message })
    })
    return () => { active = false }
  }, [isOwnProfile, key, token, userId])

  if (result?.key !== key) return <Page title="Profile" description="Loading profile…" />
  if (result.error) return <Page title="Profile"><p role="alert">{result.error}</p></Page>
  if (isOwnProfile) return <ProfileEditor key={result.profile.id} initialProfile={result.profile} token={token} />

  const { profile } = result
  return <Page title={profile.name} description={profile.role === 'FINDER' ? 'Job finder' : 'Recruiter'}>
    <section className="module-card public-profile">
      <Avatar icon={profile.avatar} />
      {profile.role === 'FINDER' ? <p>{profile.availableToHire ? 'Available to hire' : 'Unavailable to hire'}</p>
        : <p>{profile.activePostCount} active {profile.activePostCount === 1 ? 'post' : 'posts'}</p>}
      {profile.bio && <p className="module-bio">{profile.bio}</p>}
      <p>Joined {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p>
      <ReportAction key={userId} label="Report profile" token={token} target={{ reportedUserId: userId }} />
    </section>
  </Page>
}

function Avatar({ icon }) {
  return <span className="profile-avatar material-symbols-outlined" aria-hidden="true">{icon || 'person'}</span>
}

function ProfileEditor({ initialProfile, token }) {
  const navigate = useNavigate()
  const [avatar, setAvatar] = useState(initialProfile.avatar)
  const [cv, setCv] = useState(initialProfile.cv)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const isFinder = initialProfile.role === 'FINDER'

  async function perform(action) {
    setBusy(true)
    setFeedback(null)
    try {
      const message = await action()
      if (message) setFeedback({ message })
    } catch (error) {
      setFeedback({ message: error.message, error: true })
    } finally {
      setBusy(false)
    }
  }

  function save(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    perform(async () => {
      const { profile, verificationEmailSent } = await api.updateProfile(token, {
        name: fields.get('name'),
        email: fields.get('email'),
        age: fields.get('age') ? Number(fields.get('age')) : null,
        phone: fields.get('phone') || null,
        gender: fields.get('gender') || null,
        bio: fields.get('bio') || null,
        avatar,
        ...(isFinder && { availableToHire: fields.has('availableToHire') }),
      })
      useAuthStore.setState(({ session }) => {
        if (session?.accessToken !== token) return {}
        return { session: profile.email === initialProfile.email
          ? { ...session, user: { ...session.user, name: profile.name, avatar: profile.avatar } }
          : null }
      })
      if (profile.email !== initialProfile.email) {
        navigate('/verify-email', { replace: true, state: {
          email: profile.email, emailChanged: true, verificationEmailSent,
        } })
        return
      }
      return 'Profile saved.'
    })
  }

  function upload(event) {
    const [file] = event.currentTarget.files
    event.currentTarget.value = ''
    if (!file) return
    perform(async () => {
      if (file.size > 16_000_000) throw new Error('CV exceeds 16 MB.')
      const result = await api.uploadCv(token, file)
      setCv(result.cv)
      return 'CV uploaded.'
    })
  }

  return <Page title={isFinder ? 'Finder profile' : 'Recruiter profile'}
    description={isFinder ? 'Recruiters can review your profile and CV when you apply.' : 'Manage your profile and how you appear to job finders.'}>
    <form className="profile-form" onSubmit={save}>
      <fieldset className="module-card" disabled={busy}>
        <legend>{isFinder ? 'Profile avatar & availability' : 'Profile avatar'}</legend>
        <div className="profile-avatar-picker">
          <Avatar icon={avatar} />
          <div className="module-actions" role="group" aria-label="Choose a profile avatar">
            {Object.entries(avatars[initialProfile.role]).map(([icon, label]) => <button type="button" key={icon}
              aria-label={label} aria-pressed={avatar === icon} className="avatar-option" onClick={() => setAvatar(icon)}>
              <span className="material-symbols-outlined" aria-hidden="true">{icon}</span>
            </button>)}
          </div>
        </div>
        {isFinder && <label className="profile-availability"><input type="checkbox" name="availableToHire" defaultChecked={initialProfile.availableToHire} />Available to hire</label>}
      </fieldset>
      <fieldset className="module-card module-fields" disabled={busy}>
        <legend>Personal information</legend>
        <label>Full name<input name="name" defaultValue={initialProfile.name} maxLength={191} required /></label>
        <label>Email address<input name="email" type="email" defaultValue={initialProfile.email} required /></label>
        <label>Age (optional)<input name="age" type="number" min="1" max="120" defaultValue={initialProfile.age ?? ''} /></label>
        <label>Phone number (optional)<input name="phone" type="tel" maxLength={191} defaultValue={initialProfile.phone ?? ''} /></label>
        <label>Gender (optional)<select name="gender" defaultValue={initialProfile.gender ?? ''}>
          <option value="">Select gender</option><option value="female">Female</option><option value="male">Male</option>
          <option value="non-binary">Non-binary</option><option value="prefer-not">Prefer not to say</option>
        </select></label>
        <label className="module-wide">Bio<textarea name="bio" maxLength={191} defaultValue={initialProfile.bio ?? ''} rows="3" /></label>
      </fieldset>
      <fieldset className="module-card" disabled={busy}>
        <legend>CV form</legend>
        <p>PDF, TXT, or DOCX up to 16 MB.</p>
        <p>{cv ? cv.name : 'No CV uploaded.'}</p>
        <div className="module-actions">
          <label className="cv-upload">{cv ? 'Replace CV' : 'Upload CV'}<input type="file" accept=".pdf,.txt,.docx" onChange={upload} /></label>
          {cv && <>
            <button type="button" className="button-secondary" onClick={() => perform(async () => saveDownload(await api.downloadCv(token), cv.name))}>Download CV</button>
            <button type="button" className="button-secondary" onClick={() => perform(async () => {
              await api.deleteCv(token)
              setCv(null)
              return 'CV removed.'
            })}>Remove CV</button>
          </>}
        </div>
      </fieldset>
      <div className="module-actions profile-save">
        <Link to="/change-password">Change password</Link>
        <button className="button-primary" type="submit" disabled={busy}>Save profile</button>
      </div>
      {feedback && <p className={feedback.error ? 'api-error' : 'api-notice'} role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
    </form>
  </Page>
}
