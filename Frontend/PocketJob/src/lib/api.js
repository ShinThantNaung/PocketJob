const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '')

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })

  const payload = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new Error(payload?.error ?? 'Request failed')
  return payload
}

export const api = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  register: (account) => request('/auth/register', { method: 'POST', body: account }),
  logout: (token) => request('/auth/logout', { method: 'POST', token }),
  getSession: (token) => request('/auth/session', { token }),
  forgotPassword: (email) => request('/auth/password/forgot', { method: 'POST', body: { email } }),
  resetPassword: (token, newPassword) => request('/auth/password/reset', { method: 'POST', body: { token, newPassword } }),
  changePassword: (token, currentPassword, newPassword) => request('/auth/password/change', { method: 'POST', token, body: { currentPassword, newPassword } }),
  getProfile: (token) => request('/profiles/me', { token }),
  updateProfile: (token, profile) => request('/profiles/me', { method: 'PATCH', token, body: profile }),
  listNotifications: (token) => request('/notifications', { token }),
  markAllNotificationsRead: (token) => request('/notifications/read-all', { method: 'PATCH', token }),
  markNotificationRead: (token, notificationId) => request(`/notifications/${notificationId}/read`, { method: 'PATCH', token }),
}
