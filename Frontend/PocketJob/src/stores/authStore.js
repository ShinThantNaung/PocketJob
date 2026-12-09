import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '../lib/api.js'

function sessionFromLogin(response) {
  return {
    accessToken: response.accessToken,
    expiresAt: Date.now() + response.expiresIn * 1000,
    user: response.user,
  }
}

export const useAuthStore = create(persist((set, get) => ({
  session: null,
  isReady: false,
  restoreSession: async () => {
    const session = get().session
    if (!session?.accessToken || session.expiresAt <= Date.now()) {
      set({ session: null, isReady: true })
      return
    }

    try {
      const { user } = await api.getSession(session.accessToken)
      set({ session: { ...session, user } })
    } catch {
      set({ session: null })
    } finally {
      set({ isReady: true })
    }
  },
  signIn: async (email, password) => {
    const response = await api.login({ email, password })
    const session = sessionFromLogin(response)
    set({ session })
    return session
  },
  register: (account) => api.register(account),
  signOut: async () => {
    const token = get().session?.accessToken
    try {
      if (token) await api.logout(token)
    } finally {
      set({ session: null })
    }
  },
}), {
  name: 'pocketjob-auth',
  partialize: (state) => ({ session: state.session }),
}))
