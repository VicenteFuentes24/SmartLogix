import { create } from 'zustand'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { sessionManager } from '@/services/sessionManager'

export const useAuth = create(set => ({
  user: sessionManager.getUser(),
  loading: false,
  bootstrapped: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const user = await smartLogixFacade.login({ email, password })
      set({ user, loading: false })
      return user
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  register: async payload => {
    set({ loading: true, error: null })
    try {
      const user = await smartLogixFacade.register(payload)
      set({ user: sessionManager.getUser() ?? user, loading: false })
      return user
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  logout: () => {
    smartLogixFacade.logout()
    set({ user: null, error: null, bootstrapped: true })
  },

  syncSession: () => set({ user: sessionManager.getUser() }),

  updateMyPhone: async phone => {
    set({ loading: true, error: null })
    try {
      const user = await smartLogixFacade.updateMyPhone(phone)
      set({ user, loading: false })
      return user
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  refreshProfile: async () => {
    if (!sessionManager.getToken()) {
      set({ user: null, bootstrapped: true })
      return null
    }

    set({ loading: true, error: null })
    try {
      const user = await smartLogixFacade.refreshProfile()
      set({ user, loading: false, bootstrapped: true })
      return user
    } catch (error) {
      set({ user: sessionManager.getUser(), error: error.message, loading: false, bootstrapped: true })
      return sessionManager.getUser()
    }
  },
}))
