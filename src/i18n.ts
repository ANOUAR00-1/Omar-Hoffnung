import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { useSiteSettings } from './store/siteSettings'

const resources = {
  fr: { translation: { 'ui.loading': 'Chargement…', 'nav.main': 'Navigation principale', 'nav.home': 'Accueil', 'nav.about': 'L’école', 'nav.courses': 'Cours', 'nav.stories': 'Parcours', 'nav.team': 'Équipe', 'nav.testimonials': 'Avis', 'nav.blog': 'Conseils', 'nav.contact': 'Contact', 'nav.admin': 'Administration', 'header.cta': 'Rejoindre un cours', 'hero.kicker': 'Centre de langue allemande · Agadir', 'hero.title': 'Votre allemand ouvre de nouvelles portes.', 'hero.copy': 'Des cours vivants et un accompagnement personnalisé pour progresser avec confiance, du premier mot jusqu’au niveau B2.', 'hero.primary': 'Découvrir nos cours', 'hero.secondary': 'Parler avec un conseiller', 'hero.note': 'Petits groupes · Suivi personnalisé · Agadir', 'proof': 'Une école de confiance pour apprendre l’allemand', 'levels': 'Du niveau débutant aux objectifs B1/B2', 'footer': 'Apprenez l’allemand, avancez avec confiance.' } },
  en: { translation: { 'ui.loading': 'Loading…', 'nav.main': 'Main navigation', 'nav.home': 'Home', 'nav.about': 'Our school', 'nav.courses': 'Courses', 'nav.stories': 'Student life', 'nav.team': 'Team', 'nav.testimonials': 'Reviews', 'nav.blog': 'Blog', 'nav.contact': 'Contact', 'nav.admin': 'Administration', 'header.cta': 'Join a course', 'hero.kicker': 'German language center · Agadir', 'hero.title': 'Your German opens new doors.', 'hero.copy': 'Engaging classes and personal guidance to help you progress with confidence, from your first words to B2.', 'hero.primary': 'Explore our courses', 'hero.secondary': 'Talk to an advisor', 'hero.note': 'Small groups · Personal support · Agadir', 'proof': 'A trusted school for learning German', 'levels': 'From beginner level to B1/B2 goals', 'footer': 'Learn German. Move forward with confidence.' } },
  ar: { translation: { 'ui.loading': 'جارٍ التحميل…', 'nav.main': 'التنقل الرئيسي', 'nav.home': 'الرئيسية', 'nav.about': 'المدرسة', 'nav.courses': 'الدورات', 'nav.stories': 'حياة المدرسة', 'nav.team': 'الفريق', 'nav.testimonials': 'الآراء', 'nav.blog': 'مقالات', 'nav.contact': 'اتصل بنا', 'nav.admin': 'الإدارة', 'header.cta': 'انضم إلى دورة', 'hero.kicker': 'مركز تعليم اللغة الألمانية · أكادير', 'hero.title': 'الألمانية تفتح لك آفاقاً جديدة.', 'hero.copy': 'دروس تفاعلية ومرافقة شخصية لتتقدم بثقة، من كلماتك الأولى إلى مستوى B2.', 'hero.primary': 'اكتشف دوراتنا', 'hero.secondary': 'تحدث مع مستشار', 'hero.note': 'مجموعات صغيرة · متابعة شخصية · أكادير', 'proof': 'مدرسة موثوقة لتعلم الألمانية', 'levels': 'من المبتدئين إلى أهداف B1/B2', 'footer': 'تعلم الألمانية وتقدم بثقة.' } },
}

i18n.use(initReactI18next).init({ resources, lng: resolveInitialLanguage(), fallbackLng: 'fr', interpolation: { escapeValue: false } })
export { i18n }

function resolveInitialLanguage(): string {
  try {
    const { enabledLocales, defaultLocale } = useSiteSettings.getState()
    const supported = ['fr', 'en', 'ar']
    const stored = (localStorage.getItem('oh-language') ?? '').split('-')[0]
    if (stored && supported.includes(stored) && (enabledLocales as string[]).includes(stored)) return stored
    return defaultLocale
  } catch {
    return 'fr'
  }
}
