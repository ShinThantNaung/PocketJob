import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import { ApplyAction } from '../applications/ApplicationActions.jsx'
import ReportAction from '../reports/ReportAction.jsx'
import { formatSchedule, formatWage, postLabels } from './jobPresentation.js'

function MaterialIcon({ name }) {
  return <span className="material-symbols-outlined" aria-hidden="true">{name}</span>
}

function Detail({ icon, label, value }) {
  return <div className="job-popup-detail"><MaterialIcon name={icon} /><div><dt>{label}</dt><dd>{value}</dd></div></div>
}

export default function JobPostPage({ role }) {
  const navigate = useNavigate()
  const { jobPostId } = useParams()
  const token = useAuthStore((state) => state.session?.accessToken)
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    api.getJob(token, jobPostId).then(({ post }) => {
      if (active) setResult({ id: jobPostId, post })
    }).catch((error) => {
      if (active) setResult({ id: jobPostId, error: error.message })
    })
    return () => { active = false }
  }, [jobPostId, token])
  const job = result?.id === jobPostId ? result.post : null
  const isFinder = role === 'FINDER'

  if (!job) return <section className="page"><h1>Job details</h1>{result?.id === jobPostId ? <p role="alert">{result.error}</p> : <p role="status">Loading job details…</p>}<button type="button" className="button-secondary" onClick={() => navigate('/jobs')}>Back to newsfeed</button></section>

  return <section className="job-popup-backdrop" aria-label="Job post details">
    <article className="job-popup" role="dialog" aria-modal="true" aria-labelledby="job-popup-title">
      <header className="job-popup-header">
        <div className="job-popup-meta"><em className="module-stage" data-stage={job.status}>{postLabels[job.status]}</em><span>Posted {new Date(job.createdAt).toLocaleDateString()}</span></div>
        <div className="job-popup-actions">
          <button type="button" className="job-popup-close" aria-label="Close job details" onClick={() => navigate('/jobs')}><MaterialIcon name="close" /></button>
        </div>
        <h1 id="job-popup-title">{job.title}</h1>
        <div className="job-popup-company">
          <span className="job-popup-avatar"><MaterialIcon name={job.recruiter.profile?.avatar || 'storefront'} /></span>
          <span>{job.recruiter.name}</span>
          {isFinder && <Link className="job-popup-profile" to={`/profiles/${job.recruiter.id}`}><MaterialIcon name="person" />View poster profile</Link>}
        </div>
      </header>

      <dl className="job-popup-details">
        <Detail icon="payments" label="Wage" value={formatWage(job)} />
        <Detail icon="location_on" label="Location" value={job.location} />
        <Detail icon="calendar_today" label="Job time & working hours" value={formatSchedule(job)} />
        <Detail icon="group" label="Vacancies" value={`${job.vacancyCount} ${job.vacancyCount === 1 ? 'opening' : 'openings'}`} />
      </dl>

      <section className="job-popup-description"><h2>Role description</h2><p>{job.description}</p></section>
      {isFinder && <section className="job-popup-contact"><MaterialIcon name="mail" /><div><strong>Recruiter contact</strong><span>{job.contact}</span></div></section>}

      <footer className="job-popup-footer">
        <ReportAction key={job.id} label="Report post" token={token} target={{ reportedJobPostId: job.id }} />
        {isFinder && <>
          <p>{job.status === 'FULL' ? 'This post is filled.' : 'Your profile and uploaded CV will be shared with the recruiter.'}</p>
          <ApplyAction key={job.id} post={job} token={token} onApplied={(application) => setResult((current) =>
            current?.id === job.id ? { ...current, post: { ...current.post, applications: [application] } } : current)} />
        </>}
      </footer>
    </article>
  </section>
}
