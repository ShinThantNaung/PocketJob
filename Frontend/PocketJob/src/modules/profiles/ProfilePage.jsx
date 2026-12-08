import ReportAction from '../reports/ReportAction.jsx'
import Page from '../../shared/components/Page.jsx'

export default function ProfilePage({ isOwnProfile = false }) {
  return (
    <Page title={isOwnProfile ? 'Your profile' : 'Profile'} description="Profiles are under development.">
      {!isOwnProfile && (
        <div className="actions">
          <ReportAction label="Report user" />
        </div>
      )}
    </Page>
  )
}
