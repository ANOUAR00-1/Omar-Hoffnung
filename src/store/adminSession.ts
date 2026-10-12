import { create } from 'zustand'
import { isDemoAdminEnabled } from '../lib/adminEnv'

export const demoAdminCredentials = { email: 'admin@omars-hoffnung.demo', password: 'hoffnung-demo' }

type AdminSession = {
  authenticated: boolean
  email: string
  login: (email: string, password: string, remember: boolean) => boolean
  logout: () => void
}

const remembered = isDemoAdminEnabled && typeof localStorage !== 'undefined' && localStorage.getItem('oh-admin-remembered') === 'true'

export const useAdminSession = create<AdminSession>((set) => ({
  authenticated: remembered,
  email: remembered ? demoAdminCredentials.email : '',
  login: (email, password, remember) => {
    // Demo builds only: without the VITE_DEMO_ADMIN flag every login fails,
    // so a production build can never be entered with the bundled credential.
    if (!isDemoAdminEnabled) return false
    if (email.trim().toLowerCase() !== demoAdminCredentials.email || password !== demoAdminCredentials.password) return false
    if (remember) localStorage.setItem('oh-admin-remembered', 'true')
    else localStorage.removeItem('oh-admin-remembered')
    set({ authenticated: true, email: demoAdminCredentials.email })
    return true
  },
  logout: () => {
    localStorage.removeItem('oh-admin-remembered')
    set({ authenticated: false, email: '' })
  },
}))
