import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../lib/api.js'
import Page from '../../shared/components/Page.jsx'
import { useAuthStore } from '../../stores/authStore.js'

export default function AdminReportsPage({ title }) {
  const { reportId } = useParams()
  const token = useAuthStore((state) => state.session?.accessToken)
  return <Page title={title}>
    {reportId ? <ReportDetail key={reportId} reportId={reportId} token={token} /> : <ReportList token={token} />}
  </Page>
}

const reportStatuses = { PENDING: 'Pending', REVIEWED: 'Reviewed', DISMISSED: 'Dismissed' }
const reviewActions = { NO_ACTION: 'No action', DELETE_POST: 'Post removed', OTHER: 'Other action' }

function targetName(report) {
  return report.reportedJobPost?.title ?? report.reportedUser?.name ?? 'Unavailable target'
}

function ReportList({ token }) {
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    api.listReports(token, page).then(({ reports }) => {
      if (active) setResult({ page, reports })
    }).catch((error) => {
      if (active) setResult({ page, error: error.message })
    })
    return () => { active = false }
  }, [page, token])

  if (result?.page !== page) return <p role="status">Loading reports…</p>
  if (result.error) return <p role="alert" className="api-error">{result.error}</p>
  return <>
    {result.reports.length ? <ul>
      {result.reports.map((report) => <li key={report.id}>
        <Link to={`/admin/reports/${report.id}`}>{targetName(report)}</Link>
        {' · '}{reportStatuses[report.status]}
      </li>)}
    </ul> : <p>No reports on this page.</p>}
    <div className="module-actions">
      {page > 1 && <button type="button" className="button-secondary" onClick={() => setPage(page - 1)}>Previous</button>}
      {result.reports.length === 20 && <button type="button" className="button-secondary" onClick={() => setPage(page + 1)}>Next</button>}
    </div>
  </>
}

function ReportDetail({ token, reportId }) {
  const [result, setResult] = useState(null)
  const [state, setState] = useState({})
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let active = true
    api.getReport(token, reportId).then(({ report }) => {
      if (active) setResult({ report, revision })
    }).catch((error) => {
      if (active) setResult({ error: error.message, revision })
    })
    return () => { active = false }
  }, [reportId, revision, token])

  async function submit(event) {
    event.preventDefault()
    const decision = event.nativeEvent.submitter?.value
    if (!decision) return
    const adminNote = new FormData(event.currentTarget).get('adminNote').trim()
    setState({ busy: true })
    try {
      await api.reviewReport(token, reportId, {
        status: decision === 'dismiss' ? 'DISMISSED' : 'REVIEWED',
        action: decision === 'remove' ? 'DELETE_POST' : 'NO_ACTION',
        adminNote,
      })
      setRevision((current) => current + 1)
      setState({})
    } catch (error) {
      setState({ error: error.message })
      setRevision((current) => current + 1)
    }
  }

  const report = result?.report
  return <>
    <Link to="/admin/reports">Back to reports</Link>
    {state.error && <p role="alert" className="api-error">{state.error}</p>}
    {result?.revision !== revision ? <p role="status">Loading report…</p>
      : result.error ? <p role="alert" className="api-error">{result.error}</p>
        : <section className="module-card">
          <h2>{targetName(report)}</h2>
          <p>{reportStatuses[report.status]} · Reported by {report.reporter.name}</p>
          <h3>Report reason</h3>
          <p>{report.reason}</p>
          {report.reportedJobPost && <>
            <h3>Reported job post</h3>
            <p>{report.reportedJobPost.location} · {report.reportedJobPost.status}</p>
            <p>{report.reportedJobPost.description}</p>
          </>}
          {report.status === 'PENDING' && <form onSubmit={submit}>
            <label>Review note <textarea name="adminNote" maxLength={16000} disabled={state.busy} /></label>
            <div className="module-actions">
              <button type="submit" className="button-secondary" value="review" disabled={state.busy}>Mark reviewed</button>
              <button type="submit" className="button-secondary" value="dismiss" disabled={state.busy}>Dismiss report</button>
              {report.reportedJobPost && report.reportedJobPost.status !== 'DELETED' &&
                <button type="submit" className="button-primary" value="remove" disabled={state.busy}>Remove job post</button>}
            </div>
          </form>}
          {report.reviews.length > 0 && <>
            <h3>Review history</h3>
            <ul>{report.reviews.map((review) => <li key={review.id}>
              {review.admin.name} · {reviewActions[review.action]}
              {review.adminNote && <p>{review.adminNote}</p>}
            </li>)}</ul>
          </>}
        </section>}
  </>
}
