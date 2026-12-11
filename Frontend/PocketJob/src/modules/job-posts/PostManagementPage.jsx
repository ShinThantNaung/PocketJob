import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import { ReviewActions } from '../applications/ApplicationActions.jsx'
import { applicationLabels } from '../applications/applicationLabels.js'
import Page from '../../shared/components/Page.jsx'
import JobPostForm from './JobPostForm.jsx'
import { formatSchedule, postLabels } from './jobPresentation.js'

export default function PostManagementPage() {
  const { jobPostId } = useParams()
  const token = useAuthStore((state) => state.session?.accessToken)
  const [result, setResult] = useState(null)

  useEffect(() => {
    let active = true
    api.listOwnJobs(token).then(({ posts }) => {
      if (active) setResult({ posts })
    }).catch((error) => {
      if (active) setResult({ error: error.message })
    })
    return () => { active = false }
  }, [token])

  const selected = jobPostId ? result?.posts?.find(({ id }) => id === jobPostId) : result?.posts?.[0]

  function updatePost(post, id) {
    setResult(({ posts }) => ({ posts: post ? posts.map((item) => item.id === id ? post : item) : posts.filter((item) => item.id !== id) }))
  }

  return <Page className="management-page" title="Post management" description="Manage hiring posts and review applicant profiles and CVs.">
    <div className="management-grid">
      <aside className="module-card">
        <h2>Your posts</h2>
        <Link to="/jobs/new">New hiring post</Link>
        {!result && <p role="status">Loading posts…</p>}
        {result?.error && <p role="alert" className="api-error">{result.error}</p>}
        {result?.posts?.length === 0 && <p>No hiring posts yet.</p>}
        <div className="managed-posts">
          {result?.posts?.map((post) => <Link key={post.id} to={`/jobs/manage/${post.id}`}
            aria-current={post.id === selected?.id ? 'page' : undefined}>
            <strong>{post.title}</strong><span>{postLabels[post.status]}</span>
          </Link>)}
        </div>
      </aside>
      {selected && <ManagedPost key={selected.id} post={selected} token={token} onUpdate={updatePost} />}
      {jobPostId && result?.posts && !selected && <p role="alert">Job post not found.</p>}
    </div>
  </Page>
}

function ManagedPost({ post, token, onUpdate }) {
  const navigate = useNavigate()
  const [applications, setApplications] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [editing, setEditing] = useState(false)
  const [state, setState] = useState({})

  useEffect(() => {
    let active = true
    api.listApplications(token, post.id).then((result) => {
      if (active) setApplications(result.applications)
    }).catch((error) => {
      if (active) setLoadError(error.message)
    })
    return () => { active = false }
  }, [post.id, token])

  useEffect(() => {
    if (applications && window.location.hash.startsWith('#application-')) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'center' })
    }
  }, [applications])

  async function changePost(fields) {
    setState({ busy: true })
    try {
      if (fields) {
        const result = await api.updateJob(token, post.id, fields)
        onUpdate(result.post, post.id)
        setEditing(false)
        setState({ notice: 'Post updated.' })
      } else {
        await api.deleteJob(token, post.id)
        onUpdate(null, post.id)
        navigate('/jobs/manage', { replace: true })
      }
    } catch (error) {
      setState({ error: error.message })
    }
  }

  return <div className="managed-details">
    <section className="module-card">
      <div className="module-heading"><h2>{post.title}</h2><span className="module-stage" data-stage={post.status}>{postLabels[post.status]}</span></div>
      <p>{post.location} · {post.vacancyCount} {post.vacancyCount === 1 ? 'vacancy' : 'vacancies'}</p>
      <p>{formatSchedule(post)}</p>
      <div className="module-actions">
        <button type="button" className="button-secondary" disabled={state.busy} onClick={() => setEditing(!editing)}>{editing ? 'Cancel editing' : 'Edit post'}</button>
        <button type="button" className="button-secondary" disabled={state.busy} onClick={() => changePost({ status: post.status === 'FULL' ? 'RECRUITING' : 'FULL' })}>{post.status === 'FULL' ? 'Reopen post' : 'Mark as filled'}</button>
        <button type="button" className="button-secondary module-danger" disabled={state.busy} onClick={() => {
          if (window.confirm(`Delete “${post.title}”?`)) changePost(null)
        }}>Delete post</button>
      </div>
      {editing && <JobPostForm post={post} onSave={changePost} busy={state.busy} />}
      {state.error && <p className="api-error" role="alert">{state.error}</p>}
      {state.notice && <p className="api-notice" role="status">{state.notice}</p>}
    </section>
    <section className="module-card">
      <h2>Applicants{applications && ` (${applications.length})`}</h2>
      {loadError ? <p className="api-error" role="alert">{loadError}</p> : !applications && <p role="status">Loading applicants…</p>}
      {applications?.length === 0 && <p>No applications yet.</p>}
      {applications?.map((application) => {
        const { finder } = application
        return <article className="applicant-card" id={`application-${application.id}`} key={application.id}>
          <div className="module-heading">
            <div className="profile-avatar-picker">
              <span className="profile-avatar material-symbols-outlined" aria-hidden="true">{finder.avatar || 'person'}</span>
              <div><h3><Link to={`/profiles/${finder.id}`}>{finder.name}</Link></h3><p>{finder.availableToHire ? 'Available to hire' : 'Unavailable to hire'}</p></div>
            </div>
            <span className="module-stage" data-stage={application.status}>{applicationLabels[application.status]}</span>
          </div>
          <p>{[finder.email, finder.phone, finder.age && `Age ${finder.age}`, finder.gender && finder.gender.replaceAll('-', ' ')].filter(Boolean).join(' · ')}</p>
          {finder.bio && <p className="module-bio">{finder.bio}</p>}
          <p>{application.cv?.name ?? 'No CV attached'} · Applied {new Date(application.appliedAt).toLocaleDateString()}</p>
          <ReviewActions application={application} token={token} onReview={(updated) =>
            setApplications((current) => current.map((item) => item.id === updated.id ? updated : item))} />
        </article>
      })}
    </section>
  </div>
}
