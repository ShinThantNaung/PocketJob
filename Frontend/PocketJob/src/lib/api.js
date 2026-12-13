const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '')

async function request(path, { method = 'GET', token, body, download = false } = {}) {
  const multipart = body instanceof FormData
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && !multipart && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...(body !== undefined && { body: multipart ? body : JSON.stringify(body) }),
  })

  if (response.ok && download) return response.blob()
  const payload = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new Error(payload?.error ?? 'Request failed')
  return payload
}

export const api = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  register: (account) => request('/auth/register', { method: 'POST', body: account }),
  verifyEmail: (email, code) => request('/auth/email-verification/verify', { method: 'POST', body: { email, code } }),
  resendEmailVerification: (email) => request('/auth/email-verification/resend', { method: 'POST', body: { email } }),
  logout: (token) => request('/auth/logout', { method: 'POST', token }),
  getSession: (token) => request('/auth/session', { token }),
  forgotPassword: (email) => request('/auth/password/forgot', { method: 'POST', body: { email } }),
  resetPassword: (token, newPassword) => request('/auth/password/reset', { method: 'POST', body: { token, newPassword } }),
  changePassword: (token, currentPassword, newPassword) => request('/auth/password/change', { method: 'POST', token, body: { currentPassword, newPassword } }),
  getProfile: (token) => request('/profiles/me', { token }),
  updateProfile: (token, profile) => request('/profiles/me', { method: 'PATCH', token, body: profile }),
  getPublicProfile: (token, id) => request(`/profiles/${id}`, { token }),
  uploadCv: (token, file) => {
    const body = new FormData()
    body.set('cv', file)
    return request('/profiles/me/cv', { method: 'PUT', token, body })
  },
  deleteCv: (token) => request('/profiles/me/cv', { method: 'DELETE', token }),
  downloadCv: (token) => request('/profiles/me/cv', { token, download: true }),
  listJobs: (token, { q = '', page = 1 } = {}) => request(`/job-posts?${new URLSearchParams({ q, page })}`, { token }),
  listOwnJobs: (token) => request('/job-posts/mine', { token }),
  getJob: (token, id) => request(`/job-posts/${id}`, { token }),
  createJob: (token, body) => request('/job-posts', { method: 'POST', token, body }),
  updateJob: (token, id, body) => request(`/job-posts/${id}`, { method: 'PATCH', token, body }),
  deleteJob: (token, id) => request(`/job-posts/${id}`, { method: 'DELETE', token }),
  apply: (token, id) => request(`/job-posts/${id}/applications`, { method: 'POST', token }),
  getOwnApplication: (token, id) => request(`/applications/${id}`, { token }),
  listApplications: (token, id) => request(`/job-posts/${id}/applications`, { token }),
  updateApplication: (token, id, status) => request(`/applications/${id}/status`, { method: 'PATCH', token, body: { status } }),
  downloadApplicationCv: (token, id) => request(`/applications/${id}/cv`, { token, download: true }),
  listNotifications: (token, page = 1) => request(`/notifications?page=${page}`, { token }),
  markAllNotificationsRead: (token) => request('/notifications/read-all', { method: 'PATCH', token }),
  markNotificationRead: (token, notificationId) => request(`/notifications/${notificationId}/read`, { method: 'PATCH', token }),
  submitReport: (token, body) => request('/reports', { method: 'POST', token, body }),
  listOwnReports: (token) => request('/reports/mine', { token }),
  getOwnReport: (token, id) => request(`/reports/${id}`, { token }),
  listReports: (token, page) => request(`/admin/reports?page=${page}`, { token }),
  getReport: (token, id) => request(`/admin/reports/${id}`, { token }),
  reviewReport: (token, id, body) => request(`/admin/reports/${id}/reviews`, { method: 'POST', token, body }),
}

export function saveDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
