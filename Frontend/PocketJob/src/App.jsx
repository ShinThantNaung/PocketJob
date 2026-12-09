import { useEffect } from 'react'
import { BrowserRouter } from 'react-router'
import AppRoutes from './app/AppRoutes.jsx'
import { useAuthStore } from './stores/authStore.js'

export default function App() {
  const session = useAuthStore((state) => state.session)
  const isReady = useAuthStore((state) => state.isReady)
  const restoreSession = useAuthStore((state) => state.restoreSession)
  const signIn = useAuthStore((state) => state.signIn)
  const register = useAuthStore((state) => state.register)
  const signOut = useAuthStore((state) => state.signOut)

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  if (!isReady) return <div className="app-loading">Loading PocketJob…</div>

  return (
    <BrowserRouter>
      <AppRoutes session={session?.user ?? null} onSignIn={signIn} onRegister={register} onSignOut={signOut} />
    </BrowserRouter>
  )
}
