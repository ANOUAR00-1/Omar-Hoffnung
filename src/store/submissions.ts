import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { newId } from '../lib/id'

export type DemoContactMessage = {
  id: string
  name: string
  email: string
  phone: string
  subject: string
  message: string
  attachmentName?: string
  createdAt: string
  isRead?: boolean
}

type SubmissionState = {
  messages: DemoContactMessage[]
  newsletterEmails: string[]
  saveMessage: (message: Omit<DemoContactMessage, 'id' | 'createdAt'>) => void
  markMessageRead: (id: string) => void
  deleteMessage: (id: string) => void
  subscribe: (email: string) => boolean
}

function isStoredMessage(value: unknown): value is DemoContactMessage {
  if (typeof value !== 'object' || value === null) return false
  const message = value as Record<string, unknown>
  return typeof message.id === 'string' && typeof message.name === 'string'
    && typeof message.email === 'string' && typeof message.message === 'string'
    && typeof message.createdAt === 'string'
}

function sanitizePersistedSubmissions(persisted: unknown): Pick<SubmissionState, 'messages' | 'newsletterEmails'> {
  const state = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<SubmissionState>
  return {
    messages: Array.isArray(state.messages) ? state.messages.filter(isStoredMessage) : [],
    newsletterEmails: Array.isArray(state.newsletterEmails)
      ? state.newsletterEmails.filter((email): email is string => typeof email === 'string')
      : [],
  }
}

export const useSubmissions = create<SubmissionState>()(persist((set, get) => ({
  messages: [],
  newsletterEmails: [],
  saveMessage: (message) => set((state) => ({
    messages: [{ ...message, isRead: false, id: newId(), createdAt: new Date().toISOString() }, ...state.messages],
  })),
  markMessageRead: (id) => set((state) => ({ messages: state.messages.map((message) => message.id === id ? { ...message, isRead: true } : message) })),
  deleteMessage: (id) => set((state) => ({ messages: state.messages.filter((message) => message.id !== id) })),
  subscribe: (email) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (get().newsletterEmails.includes(normalizedEmail)) return false
    set((state) => ({ newsletterEmails: [...state.newsletterEmails, normalizedEmail] }))
    return true
  },
}), {
  name: 'oh-demo-submissions',
  version: 1,
  migrate: (persisted) => sanitizePersistedSubmissions(persisted),
  merge: (persisted, current) => (typeof persisted === 'object' && persisted !== null
    ? { ...current, ...sanitizePersistedSubmissions(persisted) }
    : current),
}))
