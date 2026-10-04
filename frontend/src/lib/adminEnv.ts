// Demo-only admin gate.
//
// The admin panel has no backend and therefore no real authentication.
// The demo session may only be enabled by an explicit local-development flag;
// Vite production builds always disable it even if `.env` contains `true`.
export function canUseDemoAdmin(isDevelopment: boolean, configuredFlag: string | undefined): boolean {
  return isDevelopment && configuredFlag === 'true'
}

export const isDemoAdminEnabled = canUseDemoAdmin(import.meta.env.DEV, import.meta.env.VITE_DEMO_ADMIN)
