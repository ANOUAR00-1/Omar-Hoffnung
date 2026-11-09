import type { Locale } from './content'
import { youtubeVideoId } from '../lib/youtube'

// ─────────────────────────────────────────────────────────────────────────────
// Slots replaceable field by field in the console
// (`v.entries.0…3.name/level/youtubeId`, thumbnail `img.video.0…3`). A card is
// only shown once its `youtubeId` holds a usable YouTube link or ID, so no
// invented person ever reaches visitors as if they were a real testimonial.
// ─────────────────────────────────────────────────────────────────────────────

export interface VideoTestimonial {
  id: string
  /** Student first name shown below the card */
  name: string
  /** City / level tag e.g. "B1 · Agadir" */
  level: string
  /** YouTube video ID — set to '' until a real video is provided */
  youtubeId: string
  /** Thumbnail image URL (Unsplash placeholder until real thumb is added) */
  thumbnail: string
}

/**
 * Entries without a usable YouTube link stay in the console but never render
 * publicly. Checking through the normalizer means Shorts and full URLs count
 * and broken leftover values do not.
 */
export function playableVideos(entries: readonly VideoTestimonial[]): VideoTestimonial[] {
  return entries.filter((entry) => youtubeVideoId(entry.youtubeId) !== '')
}

/**
 * Four empty slots: no invented student names, levels or ratings. The
 * thumbnails stay as neutral placeholders until the school adds its own photos.
 */
export const placeholderVideoTestimonials: VideoTestimonial[] = [
  {
    id: 'vt-1',
    name: '',
    level: '',
    youtubeId: '',
    thumbnail:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=720&fit=crop&crop=face',
  },
  {
    id: 'vt-2',
    name: '',
    level: '',
    youtubeId: '',
    thumbnail:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=720&fit=crop&crop=face',
  },
  {
    id: 'vt-3',
    name: '',
    level: '',
    youtubeId: '',
    thumbnail:
      'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=720&fit=crop&crop=face',
  },
  {
    id: 'vt-4',
    name: '',
    level: '',
    youtubeId: '',
    thumbnail:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=720&fit=crop&crop=face',
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Trilingual section header copy
// ─────────────────────────────────────────────────────────────────────────────

export const videoTestimonialsHeader: Record<
  Locale,
  { kicker: string; title: string; subtitle: string; closeLabel: string; placeholderBody: string }
> = {
  fr: {
    kicker: 'Témoignages vidéo',
    title: 'Témoignages vidéo',
    subtitle: 'Découvrez les histoires de nos étudiants',
    closeLabel: 'Fermer la vidéo',
    placeholderBody: 'Extrait vidéo disponible très prochainement sur nos canaux officiels et lors de votre entretien d’orientation à Agadir.',
  },
  en: {
    kicker: 'Video testimonials',
    title: 'Video testimonials',
    subtitle: "Discover our students' stories",
    closeLabel: 'Close video',
    placeholderBody: 'Video testimonial clip premiering soon on our official channels and during in-person counseling at Agadir.',
  },
  ar: {
    kicker: 'شهادات فيديو',
    title: 'شهادات فيديو',
    subtitle: 'اكتشف قصص طلابنا',
    closeLabel: 'إغلاق الفيديو',
    placeholderBody: 'شهادة الفيديو المصورة ستكون متاحة قريباً عبر حساباتنا أو أثناء جلستك التوجيهية في أكادير.',
  },
}

