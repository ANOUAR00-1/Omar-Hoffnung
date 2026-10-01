import { classroomImages, content, type Locale } from './content'
import type { AdminRecord } from '../store/adminContent'
import type { MediaEntry } from '../store/mediaLibrary'

/**
 * The starting content, in one place.
 *
 * Both the browser stores and the server seed script build from these, so the
 * content a fresh console shows and the content a fresh database gets are the
 * same rows — not two hand-copied lists that drift apart.
 */

const locales: Locale[] = ['fr', 'en', 'ar']

export function seedCourseRecords(): AdminRecord[] {
  return content.fr.courses.levels.map((course, index) => ({
    id: `course-${course.code.toLowerCase().replace('/', '-')}`,
    translations: Object.fromEntries(locales.map((locale) => {
      const level = content[locale].courses.levels[index]
      return [locale, { title: level.name, label: level.code, summary: level.focus, body: level.body }]
    })) as Record<Locale, AdminRecord['translations'][Locale]>,
    imageUrl: classroomImages.lesson,
    status: 'published',
    rating: 0,
    updatedAt: new Date(0).toISOString(),
  }))
}

/**
 * The library starts with the four classroom photographs the site already
 * uses. Their alt text is English because that is how the stock set was
 * catalogued; the console edits them like any other entry.
 */
export function seedMediaEntries(): MediaEntry[] {
  return [
    { id: 'seed-classroom', url: classroomImages.classroom, alt: 'Learners talking together in a bright classroom', folder: 'classrooms', createdAt: new Date(0).toISOString() },
    { id: 'seed-lesson', url: classroomImages.lesson, alt: 'A classroom prepared for learning together', folder: 'classrooms', createdAt: new Date(0).toISOString() },
    { id: 'seed-students', url: classroomImages.students, alt: 'Learners working together in a classroom', folder: 'students', createdAt: new Date(0).toISOString() },
    { id: 'seed-group', url: classroomImages.group, alt: 'Learners sharing ideas around a table', folder: 'students', createdAt: new Date(0).toISOString() },
  ]
}
