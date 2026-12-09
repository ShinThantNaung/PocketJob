import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import Page from '../../shared/components/Page.jsx'

export default function ProfilePage({ isOwnProfile = false }) {
  const accessToken = useAuthStore((state) => state.session?.accessToken)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (!isOwnProfile || !accessToken) return
    api.getProfile(accessToken).then(({ profile: nextProfile }) => setProfile(nextProfile)).catch((requestError) => setError(requestError.message))
  }, [accessToken, isOwnProfile])

  async function saveProfile(event) {
    event.preventDefault()
    try {
      const form = event.currentTarget
      const { profile: nextProfile } = await api.updateProfile(accessToken, {
        name: form.elements.name.value,
        email: form.elements.email.value,
        phone: form.elements.phone.value || null,
        bio: form.elements.bio.value || null,
      })
      setProfile(nextProfile)
      setNotice('Profile saved.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (!isOwnProfile) return <Page title="Profile" description="Public profile details are not yet available in this view." />
  if (error && !profile) return <Page title="Your profile" description={error} />
  if (!profile) return <Page title="Your profile" description="Loading your profile…" />

  return <Page title="Your profile" description="Update the account details stored by PocketJob.">
    <form className="profile-form" onSubmit={saveProfile}>
      <label>Full name<input name="name" defaultValue={profile.name} required /></label>
      <label>Email address<input name="email" type="email" defaultValue={profile.email} required /></label>
      <label>Phone number<input name="phone" defaultValue={profile.phone ?? ''} /></label>
      <label>Bio<textarea name="bio" defaultValue={profile.bio ?? ''} rows="4" /></label>
      <button className="button-primary" type="submit">Save profile</button>
    </form>
    {notice && <p className="api-notice">{notice}</p>}
    {error && <p className="api-error">{error}</p>}
  </Page>
}
