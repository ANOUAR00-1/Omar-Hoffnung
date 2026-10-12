import { create } from 'zustand'
import { isDemoAdminEnabled } from '../lib/adminEnv'
import { signIn as signInRequest, signOut } from '../lib/contentClient'

export const demoAdminCredentials = { email: 'admin@omars-hoffnung.demo', password: 'hoffnung-demo' }

/**
 * Which kind of session this console is holding.
 *
 * `server` means a real cookie-backed session and writes are allowed. `demo`
 * exists only in development, on a machine with no database, so the interface
 * can still be opened. The distinction matters because the two get different
 * answers from the API — and the console must not pretend a demo session can
 * publish.
 */
export type AdminMode = 'none' | 'server' | 'demo'

export type SignInResult = 'ok' | 'invalid' | 'throttled' | 'offline'

type AdminSession = {
  authenticated: boolean
  email: string
  mode: AdminMode
  ready: boolean
  signIn: (email: string, password: string, remember: boolean) => Promise<SignInResult>
  /** Adopts a session the browser already has, so a reload does not log out. */
  adopt: (email: string) => void
  checked: () => void
  signOut: () => Promise<void>
}

const remembered = isDemoAdminEnabled && typeof localStorage !== 'undefined' && localStorage.getItem('oh-admin-remembered') === 'true'

export const useAdminSession = create<AdminSession>((set, get) => ({
  authenticated: remembered,
  email: remembered ? demoAdminCredentials.email : '',
  mode: remembered ? 'demo' : 'none',
  ready: false,
  signIn: async (email, password, remember) => {
    const result = await signInRequest(email, password)
    if (result === 'ok') {
      set({ authenticated: true, email: email.trim().toLowerCase(), mode: 'server', ready: true })
      return 'ok'
    }
    if (result !== 'offline') return result

    // No database reachable: the dev-only demo gate, and nothing else. A
    // production build has no fallback, so a bundled credential can never open it.
    if (isDemoAdminEnabled
      && email.trim().toLowerCase() === demoAdminCredentials.email
      && password === demoAdminCredentials.password) {
      if (remember) localStorage.setItem('oh-admin-remembered', 'true')
      else localStorage.removeItem('oh-admin-remembered')
      set({ authenticated: true, email: demoAdminCredentials.email, mode: 'demo', ready: true })
      return 'ok'
    }
    return 'offline'
  },
  adopt: (email) => set({ authenticated: true, email, mode: 'server', ready: true }),
  checked: () => set((state) => (state.ready ? state : { ready: true })),
  signOut: async () => {
    localStorage.removeItem('oh-admin-remembered')
    if (get().mode === 'server') await signOut()
    set({ authenticated: false, email: '', mode: 'none', ready: true })
  },
}))
