import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { getJobPost } from './jobData.js'

function MaterialIcon({ name }) {
  return <span className="material-symbols-outlined" aria-hidden="true">{name}</span>
}

function Detail({ icon, label, value }) {
  return <div className="job-popup-detail"><MaterialIcon name={icon} /><div><dt>{label}</dt><dd>{value}</dd></div></div>
}

export default function JobPostPage({ role }) {
  const navigate = useNavigate()
  const { jobPostId } = useParams()
  const [applied, setApplied] = useState(false)
  const [reported, setReported] = useState(false)
  const job = getJobPost(jobPostId)
  const isFinder = role === 'FINDER'

  if (!job) return <section className="page"><h1>Job post not found</h1><button type="button" className="button-secondary" onClick={() => navigate('/jobs')}>Back to newsfeed</button></section>

  return <section className="job-popup-backdrop" aria-label="Job post details">
    <article className="job-popup" role="dialog" aria-modal="true" aria-labelledby="job-popup-title">
      <header className="job-popup-header">
        <div className="job-popup-meta"><em>Recruiting</em><span>Posted {job.posted}</span></div>
        <div className="job-popup-actions">
          <button type="button" className="job-popup-report" onClick={() => setReported(true)} disabled={reported}><MaterialIcon name="flag" />{reported ? 'Reported' : 'Report post'}</button>
          <button type="button" className="job-popup-close" aria-label="Close job details" onClick={() => navigate('/jobs')}><MaterialIcon name="close" /></button>
        </div>
        <h1 id="job-popup-title">{job.title}</h1>
        <div className="job-popup-company">
          <span className="job-popup-avatar"><MaterialIcon name={job.avatar} /></span>
          <span>{job.company}</span>
          {isFinder && <button type="button" className="job-popup-profile"><MaterialIcon name="person" />View poster profile</button>}
        </div>
      </header>

      <dl className="job-popup-details">
        <Detail icon="payments" label="Wage" value={job.wage} />
        <Detail icon="location_on" label="Location" value={job.location} />
        <Detail icon="calendar_today" label="Job time & working hours" value={job.schedule} />
        <Detail icon="group" label="Vacancies" value={`${job.vacancies} ${job.vacancies === 1 ? 'opening' : 'openings'}`} />
      </dl>

      <section className="job-popup-description"><h2>Role description</h2><p>{job.description}</p></section>
      {isFinder && <section className="job-popup-contact"><MaterialIcon name="mail" /><div><strong>Recruiter contact</strong><span>{job.contact}</span></div></section>}

      <footer className="job-popup-footer">
        <p>{isFinder ? (applied ? 'Your application has been saved for this demo.' : 'Your profile and uploaded CV will be shared with the recruiter.') : 'Recruiter accounts browse the newsfeed in read-only mode and cannot apply to job posts.'}</p>
        {isFinder && <button type="button" className={applied ? 'button-secondary' : 'button-primary'} onClick={() => setApplied(true)}>{applied ? 'Application sent' : 'Apply for this job'}</button>}
      </footer>
    </article>
  </section>
}
