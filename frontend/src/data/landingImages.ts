import { classroomImages, heroImages } from './content'
import { placeholderVideoTestimonials } from './videoTestimonials'

/**
 * Every image slot on the public landing page, keyed by the same dotted path the
 * console edits. These are the authored defaults: an operator override replaces
 * one, nothing else moves.
 *
 * All of this photography is stock placeholder work — replace it with the
 * school's own images before launch, not with invented claims.
 */
const SHOWCASE_IMAGES = [
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1600&q=85',
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=85',
]

export const landingImageDefaults: Record<string, string> = {
  'img.showcase.0': SHOWCASE_IMAGES[0],
  'img.showcase.1': SHOWCASE_IMAGES[1],
  'img.showcase.2': SHOWCASE_IMAGES[2],
  'img.showcase.3': SHOWCASE_IMAGES[3],
  'img.journey.main': heroImages.students,
  'img.journey.0': classroomImages.group,
  'img.journey.1': classroomImages.lesson,
  'img.journey.2': classroomImages.classroom,
  'img.journey.3': SHOWCASE_IMAGES[3],
  'img.footer.plate': classroomImages.classroom,

  // Interior page heroes. Shared page heroes are decorative (alt="").
  'img.about.hero': heroImages.students,
  'img.about.story': classroomImages.group,
  'img.courses.hero': heroImages.lesson,
  'img.stories.hero': heroImages.classroom,
  'img.stories.social': classroomImages.students,
  'img.team.hero': heroImages.students,
  'img.testimonials.hero': heroImages.students,
  'img.blog.hero': heroImages.lesson,
  'img.contact.hero': heroImages.students,

  // Portrait video plates. The operator replaces the demo thumbnails together
  // with the demo names and video ids.
  'img.video.0': placeholderVideoTestimonials[0].thumbnail,
  'img.video.1': placeholderVideoTestimonials[1].thumbnail,
  'img.video.2': placeholderVideoTestimonials[2].thumbnail,
  'img.video.3': placeholderVideoTestimonials[3].thumbnail,
}
