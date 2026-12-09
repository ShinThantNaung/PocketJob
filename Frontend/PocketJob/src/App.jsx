import { useState } from 'react'
import { BrowserRouter } from 'react-router'
import AppRoutes from './app/AppRoutes.jsx'

export const DEMO_ACCOUNTS = {
  'finder@pocketjob.demo': { role: 'FINDER', name: 'Maya Lin' },
  'recruiter@pocketjob.demo': { role: 'RECRUITER', name: 'Alex Rivera' },
}

export default function App({ session: initialSession = null }) {
  const [session, setSession] = useState(initialSession)

  function signIn(email) {
    const account = DEMO_ACCOUNTS[email.trim().toLowerCase()]
    if (!account) return null
    const nextSession = { email: email.trim().toLowerCase(), ...account }
    setSession(nextSession)
    return nextSession
  }

  return (
    <BrowserRouter>
      <AppRoutes session={session} onSignIn={signIn} onSignOut={() => setSession(null)} />
    </BrowserRouter>
  )
}
