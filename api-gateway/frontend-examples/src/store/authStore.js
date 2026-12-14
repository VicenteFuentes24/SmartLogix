import { create } from 'zustand'
import { authApi } from '@/services/apiClient'

const savedUser = JSON.parse(localStorage.getItem('smartlogix_user') || 'null')

const normalizeUser = data => ({
  id: data.id,
  nombre: data.name,
  apellido: data.lastname,
  email: data.email,
  role: data.rol,
  active: data.status ? data.status === 'ACTIVE' : true,
  phone: data.phone || '',
  address: data.address || '',
})

function persistSession(data) {
  localStorage.setItem('smartlogix_token', data.token)

  const user = normalizeUser(data)
  localStorage.setItem('smartlogix_user', JSON.stringify(user))

  return user
}

export const useAuth = create(set => ({
  user: savedUser,

  login: async (email, password) => {
    const data = await authApi.login({ email, password })
    const user = persistSession(data)
    set({ user })

    return user
  },

  register: async ({ nombre, apellido, email, password, phone, address }) => {
    const data = await authApi.register({
      name: nombre,
      lastname: apellido,
      email,
      password,
      phone,
      address,
    })

    const user = persistSession(data)
    set({ user })

    return user
  },

  registerAdmin: async ({ nombre, apellido, email, password, phone, address }) => {
    const data = await authApi.registerAdmin({
      name: nombre,
      lastname: apellido,
      email,
      password,
      phone,
      address,
    })

    const user = persistSession(data)
    set({ user })

    return user
  },

  refreshMe: async () => {
    const data = await authApi.me()
    const user = normalizeUser(data)
    localStorage.setItem('smartlogix_user', JSON.stringify(user))
    set({ user })

    return user
  },

  loginAs: role => {
    const demoUser = {
      id: role === 'ADMIN' ? 'demo-admin' : 'demo-client',
      nombre: role === 'ADMIN' ? 'Admin' : 'Cliente',
      apellido: 'Demo',
      email: role === 'ADMIN' ? 'admin@smartlogix.cl' : 'cliente@demo.cl',
      role,
      active: true,
    }

    set({ user: demoUser })
  },

  logout: async () => {
    try {
      if (localStorage.getItem('smartlogix_token')) {
        await authApi.logout()
      }
    } finally {
      localStorage.removeItem('smartlogix_token')
      localStorage.removeItem('smartlogix_user')
      set({ user: null })
    }
  },
}))