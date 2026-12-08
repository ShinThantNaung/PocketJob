import { useParams } from 'react-router'
import { ReviewActions } from '../applications/ApplicationActions.jsx'
import Page from '../../shared/components/Page.jsx'

export default function PostManagementPage() {
  const { jobPostId } = useParams()

  return (
    <Page title="Post management" description="Post editing and applicant review are under development.">
      {jobPostId && <ReviewActions />}
    </Page>
  )
}
