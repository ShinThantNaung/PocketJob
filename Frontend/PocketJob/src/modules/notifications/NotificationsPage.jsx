import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import Page from '../../shared/components/Page.jsx'

export default function NotificationsPage() {
  const accessToken = useAuthStore((state) => state.session?.accessToken)
  const [notifications, setNotifications] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!accessToken) return
    api.listNotifications(accessToken).then(({ notifications: items }) => setNotifications(items)).catch((requestError) => setError(requestError.message))
  }, [accessToken])

  async function markAllRead() {
    try {
      await api.markAllNotificationsRead(accessToken)
      setNotifications((items) => items.map((item) => ({ ...item, isRead: true })))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function markRead(notificationId) {
    try {
      const { notification } = await api.markNotificationRead(accessToken, notificationId)
      setNotifications((items) => items.map((item) => item.id === notificationId ? notification : item))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return <Page title="Notifications" description="Updates from your PocketJob account.">
    <div className="notification-actions"><button className="button-secondary" type="button" onClick={markAllRead}>Mark all read</button></div>
    {error && <p className="api-error">{error}</p>}
    {!notifications && !error && <p className="page-loading">Loading notifications…</p>}
    {notifications?.length === 0 && <p className="page-loading">You have no notifications.</p>}
    <ul className="notification-list">
      {notifications?.map((notification) => <li key={notification.id} className={notification.isRead ? '' : 'notification-list--unread'}>
        <button type="button" onClick={() => markRead(notification.id)} disabled={notification.isRead}>
          <strong>{notification.title}</strong><span>{notification.message}</span><small>{new Date(notification.createdAt).toLocaleString()}</small>
        </button>
      </li>)}
    </ul>
  </Page>
}
