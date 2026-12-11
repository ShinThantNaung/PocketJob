import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import Page from '../../shared/components/Page.jsx'

export default function MyReportsPage() {
  const { reportId } = useParams()
  const token = useAuthStore((state) => state.session?.accessToken)
  const [result, setResult] = useState(null)
  const key = reportId ?? 'mine'

  useEffect(() => {
    let active = true
    const request = reportId ? api.getOwnReport(token, reportId) : api.listOwnReports(token)
    request.then((value) => { if (active) setResult({ key, ...value }) })
      .catch((error) => { if (active) setResult({ key, error: error.message }) })
    return () => { active = false }
  }, [key, reportId, token])

  const current = result?.key === key ? result : null

  return <Page title={reportId ? 'Report status' : 'Your reports'}>
    {current?.error && <p role="alert" className="api-error">{current.error}</p>}
    {!current && <p role="status">Loading reports…</p>}
    {current?.reports?.length === 0 && <p>You have not submitted any reports.</p>}
    {(current?.reports ?? (current?.report ? [current.report] : [])).map((report) => <section key={report.id} className="module-card public-profile">
      <h2>{report.reportedJobPost?.title ?? report.reportedUser?.name ?? 'Reported item'}</h2>
      <p>Status: {report.status.toLowerCase()}</p>
      <p>{report.reason}</p>
      <p>Submitted {new Date(report.createdAt).toLocaleDateString()}</p>
      {report.reportedJobPost && report.reportedJobPost.status !== 'DELETED' && <Link to={`/jobs/${report.reportedJobPost.id}`}>View job post</Link>}
      {report.reportedUser && <Link to={`/profiles/${report.reportedUser.id}`}>View profile</Link>}
      {!reportId && <p><Link to={`/reports/${report.id}`}>View report status</Link></p>}
    </section>)}
    {reportId && <p><Link to="/reports">All your reports</Link></p>}
  </Page>
}
