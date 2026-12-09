import { useEffect, useRef, useState } from 'react'
import { api, saveDownload } from '../../lib/api.js'
import ReportAction from '../reports/ReportAction.jsx'

import { applicationLabels } from './applicationLabels.js'

export function ApplyAction({ post, token, onApplied }) {
  const [state, setState] = useState({})
  const status = post.applications?.[0]?.status

  async function apply() {
    setState({ busy: true })
    try {
      const { application } = await api.apply(token, post.id)
      onApplied(application)
      setState({})
    } catch (error) {
      try {
        const { post: latest } = await api.getJob(token, post.id)
        if (latest.applications?.length) {
          onApplied(latest.applications[0])
          setState({})
          return
        }
      } catch {
        // Preserve the submission error if the post is no longer accessible.
      }
      setState({ error: error.message })
    }
  }

  if (status) return <span className="module-stage" data-stage={status} role="status">Applied · {applicationLabels[status]}</span>
  return <div>
    <button type="button" className="button-primary" onClick={apply} disabled={state.busy || post.status !== 'RECRUITING'}>
      {state.busy ? 'Submitting…' : post.status === 'RECRUITING' ? 'Apply for this job' : 'Applications closed'}
    </button>
    {state.error && <p role="alert" className="api-error">{state.error}</p>}
  </div>
}

export function ReviewActions({ application, token, onReview }) {
  const [state, setState] = useState({})
  const [preview, setPreview] = useState(null)
  const type = application.cv?.type
  const canPreview = type === 'text/plain' || type === 'application/pdf'

  function togglePreview() {
    if (preview) {
      setPreview(null)
      return
    }
    run(async () => {
      const blob = await api.downloadApplicationCv(token, application.id)
      setPreview(type === 'text/plain' ? { text: await blob.text() } : { blob })
    })
  }

  async function run(action) {
    setState({ busy: true })
    try {
      await action()
      setState({})
    } catch (error) {
      setState({ error: error.message })
    }
  }
  async function review(status) {
    setState({ busy: true })
    try {
      const result = await api.updateApplication(token, application.id, status)
      onReview(result.application)
      setState({ notice: `Applicant ${status === 'ACCEPTED' ? 'Accepted' : 'Rejected'}`, status })
    } catch (error) {
      setState({ error: error.message })
    }
  }

  return <>
    <div className="module-actions">
      {canPreview && <button type="button" className="button-secondary" disabled={state.busy} aria-expanded={Boolean(preview)} onClick={togglePreview}>{preview ? 'Hide CV preview' : 'View CV form'}</button>}
      {application.cv && <button type="button" className="button-secondary" disabled={state.busy}
        onClick={() => run(async () => saveDownload(await api.downloadApplicationCv(token, application.id), application.cv.name))}>Download CV</button>}
      <ReportAction key={application.finder.id} label="Report finder" token={token}
        target={{ reportedUserId: application.finder.id }} />
      <button type="button" className="button-secondary" disabled={state.busy || application.status === 'REJECTED'} onClick={() => review('REJECTED')}>Reject</button>
      <button type="button" className="button-primary" disabled={state.busy || application.status === 'ACCEPTED'} onClick={() => review('ACCEPTED')}>Accept</button>
    </div>
    {preview?.blob && <PdfPreview blob={preview.blob} />}
    {preview?.text !== undefined && <pre className="cv-preview">{preview.text}</pre>}
    {state.notice && <p className="application-review-notice" data-status={state.status} role="status" aria-live="polite">{state.notice}</p>}
    {state.error && <p className="api-error" role="alert">{state.error}</p>}
  </>
}

function PdfPreview({ blob }) {
  const preview = useRef(null)
  useEffect(() => {
    const url = URL.createObjectURL(blob)
    preview.current.data = url
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return <object ref={preview} className="cv-preview" type="application/pdf" aria-label="CV preview">Use Download CV to read this document.</object>
}
