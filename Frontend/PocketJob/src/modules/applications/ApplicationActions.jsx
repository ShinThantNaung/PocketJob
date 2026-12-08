import ReportAction from '../reports/ReportAction.jsx'

export function ApplyAction() {
  return <button type="button" disabled>Apply for this job</button>
}

export function ReviewActions() {
  return (
    <div className="actions">
      <button type="button" disabled>View CV</button>
      <button type="button" disabled>Accept</button>
      <button type="button" disabled>Reject</button>
      <ReportAction label="Report finder" />
    </div>
  )
}
