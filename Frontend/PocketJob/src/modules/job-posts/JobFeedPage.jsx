import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { JOBS } from './jobData.js'

function JobCard({ job, isRecruiter, selected, onSelect, onOpen }) {
  const company = isRecruiter && job.ownPost ? `${job.company} (Your post)` : job.company

  return <button className={`job-card${selected ? ' job-card--selected' : ''}`} type="button" onClick={() => onSelect(job)} onDoubleClick={() => onOpen(job.id)} aria-label={`${job.title}. Double-click for job details.`}>
    <span className="job-card-top"><span><strong>{job.title}</strong><small>{company}</small><small>{job.location}</small></span><em>Recruiting</em></span>
    <span className="job-card-meta"><b>{job.wage}</b><small>{job.schedule}</small></span>
  </button>
}

export default function JobFeedPage({ role = 'FINDER' }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selectedJob, setSelectedJob] = useState(JOBS[0])
  const isRecruiter = role === 'RECRUITER'
  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return keyword ? JOBS.filter((job) => [job.title, job.company, job.location, job.description].join(' ').toLowerCase().includes(keyword)) : JOBS
  }, [query])
  const selected = results.find((job) => job.id === selectedJob.id) ?? results[0]

  return <div className="dashboard">
    <section className="dashboard-heading">
      <div>
        <h1>{isRecruiter ? 'Your hiring workspace' : 'Find your next part-time job'}</h1>
        <p>{isRecruiter ? 'Browse active openings, publish a role, and keep your hiring pipeline moving.' : 'Browse open shifts from local recruiters and apply with your saved profile and CV.'}</p>
      </div>
    </section>
    <section className="dashboard-search" aria-label="Job search">
      <span>{results.length} job {results.length === 1 ? 'post' : 'posts'}</span>
      <div>
        <span className="material-symbols-outlined" aria-hidden="true">search</span>
        <input id="job-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by job title, location, or description..." />
        <button type="button">Search</button>
      </div>
    </section>
    <section className="job-board" aria-label="Job posts">
      <div className="job-list" role="list">
        {results.length
          ? results.map((job) => <JobCard key={job.id} job={job} isRecruiter={isRecruiter} selected={selected?.id === job.id} onSelect={setSelectedJob} onOpen={(jobId) => navigate(`/jobs/${jobId}`)} />)
          : <div className="job-empty"><strong>No matching job posts</strong><span>Try another keyword such as barista, library, or downtown.</span></div>}
      </div>
    </section>
  </div>
}
