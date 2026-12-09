export const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function formatSchedule(post) {
  return post.schedules.map(({ dayOfWeek, startTime, endTime }) => `${days[dayOfWeek]} ${startTime}–${endTime}`).join(', ') || 'Schedule not listed'
}

export function formatWage(post) {
  return post.wage == null ? 'Wage not listed' : [post.wage, post.wageUnit].filter(Boolean).join(' ')
}

export const postLabels = { RECRUITING: 'Recruiting', FULL: 'Full', DELETED: 'Deleted' }
