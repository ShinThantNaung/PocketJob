import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import Page from '../../shared/components/Page.jsx'

export default function MyApplicationPage() {
  const { applicationId } = useParams()
  const token = useAuthStore((state) => state.session?.accessToken)
  const [result, setResult] = useState(null)

  useEffect(() => {
    let active = true
    api.getOwnApplication(token, applicationId)
      .then(({ application }) => { if (active) setResult({ id: applicationId, application }) })
      .catch((error) => { if (active) setResult({ id: applicationId, error: error.message }) })
    return () => { active = false }
  }, [applicationId, token])

  const current = result?.id === applicationId ? result : null
  const application = current?.application
  return <Page title="Application status">
    {!current && <p role="status">Loading application…</p>}
    {current?.error && <p role="alert" className="api-error">{current.error}</p>}
    {application && <section className="module-card public-profile">
      <h2>{application.jobPost.title}</h2>
      <p>{application.jobPost.location}</p>
      <p>Status: {application.status.toLowerCase()}</p>
      <p>Applied {new Date(application.appliedAt).toLocaleDateString()}</p>
      {application.jobPost.status !== 'DELETED' && <Link to={`/jobs/${application.jobPost.id}`}>View job post</Link>}
    </section>}
  </Page>
}
