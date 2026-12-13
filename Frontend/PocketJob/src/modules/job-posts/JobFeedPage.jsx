import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import { formatSchedule, formatWage, postLabels } from './jobPresentation.js'

export default function JobFeedPage({ role }) {
  const token = useAuthStore((state) => state.session?.accessToken)
  const userId = useAuthStore((state) => state.session?.user.id)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      api.listJobs(token, { q: query.trim(), page }).then(({ posts, hasMore }) => {
        if (active) setResult((current) => ({
          posts: page === 1 ? posts : [...(current?.posts ?? []), ...posts], hasMore,
        }))
      }).catch((error) => {
        if (active) setResult({ error: error.message })
      }).finally(() => { if (active) setLoading(false) })
    }, page === 1 ? 250 : 0)
    return () => { active = false; clearTimeout(timer) }
  }, [token, query, page])

  const isRecruiter = role === 'RECRUITER'
  const posts = result?.posts ?? []

  return <div className="dashboard">
    <section className="dashboard-heading">
      <div>
        <h1>{isRecruiter ? 'Your hiring workspace' : 'Find your next part-time job'}</h1>
        <p>{isRecruiter ? 'Browse openings and manage your hiring posts.' : 'Browse local openings and apply with your saved profile and CV.'}</p>
      </div>
    </section>
    <section className="dashboard-search" aria-label="Job search">
      <span>{posts.length} job {posts.length === 1 ? 'post' : 'posts'}</span>
      <div>
        <span className="material-symbols-outlined" aria-hidden="true">search</span>
        <input aria-label="Search job posts" type="search" value={query} onChange={(event) => {
          setQuery(event.target.value)
          setPage(1)
          setResult(null)
          setLoading(true)
        }} placeholder="Search by title, location, or description…" />
      </div>
    </section>
    <section className="job-board" aria-label="Job posts">
      <div className="job-list">
        {!result && <p role="status">Loading job posts…</p>}
        {result?.error && <p className="api-error" role="alert">{result.error}</p>}
        {result?.posts && !posts.length && <div className="job-empty"><strong>{query.trim() ? 'No matching job posts' : 'No job posts yet'}</strong></div>}
        {posts.map((job) => <Link className="job-card live-job-card" to={`/jobs/${job.id}`} key={job.id}>
          <span className="job-card-top"><span><strong>{job.title}</strong><small>{job.recruiter.name}{job.recruiter.id === userId && ' (Your post)'}</small><small>{job.location}</small></span>
            <em className="module-stage" data-stage={job.status}>{postLabels[job.status]}</em></span>
          <span className="job-card-meta"><b>{formatWage(job)}</b><small>{formatSchedule(job)}</small></span>
        </Link>)}
        {result?.hasMore && <button className="button-secondary" type="button" disabled={loading} onClick={() => {
          setLoading(true)
          setPage((value) => value + 1)
        }}>{loading ? 'Loading…' : 'Load more jobs'}</button>}
      </div>
    </section>
  </div>
}
