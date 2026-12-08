import { ApplyAction } from '../applications/ApplicationActions.jsx'
import ReportAction from '../reports/ReportAction.jsx'
import Page from '../../shared/components/Page.jsx'

export default function JobPostPage({ role }) {
  return (
    <Page title="Job post" description="Job details and actions are under development.">
      <div className="actions">
        {role === 'FINDER' && <ApplyAction />}
        <ReportAction label="Report post" />
      </div>
    </Page>
  )
}
