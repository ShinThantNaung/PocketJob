import { useRef, useState } from 'react'
import { days } from './jobPresentation.js'

export default function JobPostForm({ post, busy, onSave }) {
  const nextKey = useRef(post?.schedules.length ?? 1)
  const [rows, setRows] = useState(() => post?.schedules.length
    ? post.schedules.map((row, key) => ({ ...row, key }))
    : [{ key: 0, dayOfWeek: 1, startTime: '', endTime: '' }])

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fields = Object.fromEntries(form)
    onSave({
      ...fields,
      vacancyCount: Number(fields.vacancyCount),
      wage: fields.wage === '' ? null : Number(fields.wage),
      wageUnit: fields.wage === '' ? null : fields.wageUnit.trim() || null,
      schedules: rows.map(({ dayOfWeek, startTime, endTime }) => ({ dayOfWeek, startTime, endTime })),
    })
  }

  function changeRow(key, change) {
    setRows((current) => current.map((row) => row.key === key ? { ...row, ...change } : row))
  }

  return <form className="profile-form" onSubmit={submit}>
    <fieldset className="module-card module-fields" disabled={busy}>
      <legend>Job details</legend>
      <label>Job title<input name="title" defaultValue={post?.title} maxLength={191} required /></label>
      <label>Location<input name="location" defaultValue={post?.location} maxLength={191} required /></label>
      <label>Recruiter contact<input name="contact" defaultValue={post?.contact} maxLength={191} required /></label>
      <label>Vacancies<input name="vacancyCount" type="number" min="1" max="2147483647" defaultValue={post?.vacancyCount ?? 1} required /></label>
      <label>Wage (optional)<input name="wage" type="number" min="0" max="99999999.99" step="0.01" defaultValue={post?.wage ?? ''} /></label>
      <label>Wage unit (optional)<input name="wageUnit" placeholder="e.g. MMK per hour" maxLength={191} defaultValue={post?.wageUnit ?? ''} /></label>
      <label className="module-wide">Role description<textarea name="description" defaultValue={post?.description} rows="4" maxLength={10000} required /></label>
    </fieldset>
    <fieldset className="module-card" disabled={busy}>
      <legend>Working hours</legend>
      {rows.map((row) => <div className="schedule-row" key={row.key}>
        <label>Day<select value={row.dayOfWeek} onChange={(event) => changeRow(row.key, { dayOfWeek: Number(event.target.value) })}>
          {days.map((day, index) => <option value={index} key={day}>{day}</option>)}
        </select></label>
        <label>Start<input type="time" required value={row.startTime} onChange={(event) => changeRow(row.key, { startTime: event.target.value })} /></label>
        <label>End<input type="time" required value={row.endTime} onChange={(event) => changeRow(row.key, { endTime: event.target.value })} /></label>
        <button className="button-secondary" type="button" disabled={rows.length === 1} onClick={() => setRows((current) => current.filter(({ key }) => key !== row.key))}>Remove shift</button>
      </div>)}
      <button className="button-secondary" type="button" disabled={rows.length >= 42} onClick={() => {
        const key = nextKey.current++
        setRows((current) => [...current, { key, dayOfWeek: 1, startTime: '', endTime: '' }])
      }}>Add shift</button>
    </fieldset>
    <div className="module-actions profile-save">
      <button type="submit" className="button-primary" disabled={busy}>{post ? 'Save changes' : 'Publish post'}</button>
    </div>
  </form>
}
