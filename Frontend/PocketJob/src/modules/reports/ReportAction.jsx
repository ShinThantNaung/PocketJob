import { useState } from 'react'
import { api } from '../../lib/api.js'

export default function ReportAction({ label, token, target }) {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState({})

  async function submit(event) {
    event.preventDefault()
    const reason = new FormData(event.currentTarget).get('reason').trim()
    if (!reason) {
      setState({ error: 'Enter a reason for the report.' })
      return
    }
    setState({ busy: true })
    try {
      await api.submitReport(token, { ...target, reason })
      setOpen(false)
      setState({ submitted: true })
    } catch (error) {
      setState({ error: error.message })
    }
  }

  if (state.submitted) return <p role="status">Report submitted.</p>
  return <div>
    <button type="button" className="button-secondary" aria-expanded={open}
      disabled={state.busy} onClick={() => setOpen(!open)}>{open ? 'Cancel report' : label}</button>
    {open && <form onSubmit={submit}>
      <label>Reason <textarea name="reason" required maxLength={16000} disabled={state.busy} /></label>
      <button type="submit" className="button-primary" disabled={state.busy}>
        {state.busy ? 'Submitting…' : 'Submit report'}
      </button>
      {state.error && <p role="alert" className="api-error">{state.error}</p>}
    </form>}
  </div>
}
