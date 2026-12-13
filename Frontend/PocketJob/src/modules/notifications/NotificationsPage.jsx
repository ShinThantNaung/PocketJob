import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import Page from '../../shared/components/Page.jsx'

export default function NotificationsPage() {
  const navigate = useNavigate()
  const accessToken = useAuthStore((state) => state.session?.accessToken)
  const [notifications, setNotifications] = useState(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!accessToken) return
    let active = true
    api.listNotifications(accessToken, page).then(({ notifications: items, hasMore: more }) => {
      if (!active) return
      setNotifications((current) => page === 1 ? items : [...(current ?? []), ...items])
      setHasMore(more)
    }).catch((requestError) => {
      if (active) setError(requestError.message)
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [accessToken, page])

  async function markAllRead() {
    try {
      await api.markAllNotificationsRead(accessToken)
      setNotifications((items) => items.map((item) => ({ ...item, isRead: true })))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function openNotification(notification) {
    try {
      if (!notification.isRead) {
        const { notification: updated } = await api.markNotificationRead(accessToken, notification.id)
        setNotifications((items) => items.map((item) => item.id === notification.id ? updated : item))
      }
      const legacyTargets = {
        APPLICATION_RECEIVED: '/jobs/manage',
        APPLICATION_STATUS: '/jobs',
        REPORT_REVIEWED: '/reports',
      }
      navigate(notification.targetPath ?? legacyTargets[notification.type] ?? '/notifications')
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
        <button type="button" onClick={() => openNotification(notification)}>
          <strong>{notification.title}</strong><span>{notification.message}</span><small>{new Date(notification.createdAt).toLocaleString()}</small>
        </button>
      </li>)}
    </ul>
    {hasMore && <button className="button-secondary" type="button" disabled={loading} onClick={() => {
      setLoading(true)
      setPage((value) => value + 1)
    }}>{loading ? 'Loading…' : 'Load more notifications'}</button>}
  </Page>
}
