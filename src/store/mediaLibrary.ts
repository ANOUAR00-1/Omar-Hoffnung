import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { classroomImages } from '../data/content'
import { newId } from '../lib/id'

export type MediaEntry = {
  id: string
  url: string
  alt: string
  folder: string
  createdAt: string
}

type MediaLibraryState = {
  entries: MediaEntry[]
  addEntry: (entry: Omit<MediaEntry, 'id' | 'createdAt'>) => void
  updateEntry: (id: string, patch: Partial<Omit<MediaEntry, 'id' | 'createdAt'>>) => void
  deleteEntry: (id: string) => void
}

const seedEntries: MediaEntry[] = [
  { id: 'seed-classroom', url: classroomImages.classroom, alt: 'Learners talking together in a bright classroom', folder: 'classrooms', createdAt: new Date(0).toISOString() },
  { id: 'seed-lesson', url: classroomImages.lesson, alt: 'A classroom prepared for learning together', folder: 'classrooms', createdAt: new Date(0).toISOString() },
  { id: 'seed-students', url: classroomImages.students, alt: 'Learners working together in a classroom', folder: 'students', createdAt: new Date(0).toISOString() },
  { id: 'seed-group', url: classroomImages.group, alt: 'Learners sharing ideas around a table', folder: 'students', createdAt: new Date(0).toISOString() },
]

function isStoredEntry(value: unknown): value is MediaEntry {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Record<string, unknown>
  return typeof entry.id === 'string' && typeof entry.url === 'string' && entry.url.length > 0
}

function sanitizePersistedMedia(persisted: unknown): Pick<MediaLibraryState, 'entries'> {
  const state = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<
    Pick<MediaLibraryState, 'entries'>
  >
  // Only seed when nothing was ever stored; a stored empty array means the
  // user deleted everything and must stay empty.
  const entries = Array.isArray(state.entries) ? state.entries.filter(isStoredEntry) : seedEntries
  return { entries }
}

export const useMediaLibrary = create<MediaLibraryState>()(
  persist(
    (set) => ({
      entries: seedEntries,
      addEntry: (entry) =>
        set((state) => ({
          entries: [{ ...entry, id: newId(), createdAt: new Date().toISOString() }, ...state.entries],
        })),
      updateEntry: (id, patch) =>
        set((state) => ({ entries: state.entries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)) })),
      deleteEntry: (id) => set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) })),
    }),
    {
      name: 'oh-media-library',
      version: 2,
      migrate: (persisted) => sanitizePersistedMedia(persisted),
      merge: (persisted, current) => (typeof persisted === 'object' && persisted !== null
        ? { ...current, ...sanitizePersistedMedia(persisted) }
        : current),
    },
  ),
)
