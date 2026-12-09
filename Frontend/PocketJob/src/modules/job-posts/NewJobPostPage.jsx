import { useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../../lib/api.js'
import { useAuthStore } from '../../stores/authStore.js'
import Page from '../../shared/components/Page.jsx'
import JobPostForm from './JobPostForm.jsx'

export default function NewJobPostPage() {
  const token = useAuthStore((state) => state.session?.accessToken)
  const navigate = useNavigate()
  const [state, setState] = useState({})
  async function create(fields) {
    setState({ busy: true })
    try {
      const { post } = await api.createJob(token, fields)
      navigate(`/jobs/manage/${post.id}`, { replace: true })
    } catch (error) {
      setState({ error: error.message })
    }
  }

  return <Page title="New hiring post">
    <JobPostForm busy={state.busy} onSave={create} />
    {state.error && <p className="api-error" role="alert">{state.error}</p>}
  </Page>
}
