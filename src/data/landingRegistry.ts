/**
 * The editable surface of the public landing page, in render order.
 *
 * Each entry names a dotted path the override store keys on, the role the console
 * labels it with, and the kind of input it needs. Paths are prefixed by where the
 * authored value lives: `l.` landingCopy, `c.` content, `p.` phase4, `hero.` the
 * hero slides, `img.` image slots. Anything not listed here stays in source.
 *
 * Structure (how many cards a section renders, where a button links) is a code
 * decision and deliberately not editable from the console.
 */

export type LandingFieldKind = 'text' | 'textarea' | 'image' | 'select'

export type LandingRole =
  | 'title' | 'titleLead' | 'titleAccent' | 'subtitle' | 'body' | 'intro' | 'listTitle'
  | 'cta' | 'ctaTarget' | 'tag' | 'note' | 'label' | 'linkLabel' | 'value' | 'alt' | 'image'
  | 'question' | 'answer' | 'aria' | 'badge' | 'stepLabel'

export type LandingSectionId =
  | 'hero' | 'facts' | 'about' | 'showcase' | 'programs' | 'why' | 'journey'
  | 'testimonials' | 'visit' | 'faq' | 'cta' | 'nav' | 'footer' | 'drawer'

export type LandingField = { path: string; role: LandingRole; kind: LandingFieldKind; max: number; group?: string }

export type LandingSection = { id: LandingSectionId; fields: LandingField[] }

const text = (path: string, role: LandingRole, max = 160, group?: string): LandingField => ({ path, role, kind: 'text', max, group })
const long = (path: string, role: LandingRole, max = 700): LandingField => ({ path, role, kind: 'textarea', max })
const image = (path: string, group?: string): LandingField => ({ path, role: 'image', kind: 'image', max: 400, group })

const HERO_FIELDS = (index: number): LandingField[] => [
  text(`hero.${index}.titleLead`, 'titleLead', 60),
  text(`hero.${index}.titleAccent`, 'titleAccent', 60),
  long(`hero.${index}.body`, 'body', 320),
  text(`hero.${index}.primary`, 'cta', 40),
  { path: `hero.${index}.primaryTo`, role: 'ctaTarget', kind: 'select', max: 20 },
  text(`hero.${index}.secondary`, 'cta', 40),
  { path: `hero.${index}.secondaryTo`, role: 'ctaTarget', kind: 'select', max: 20 },
  text(`hero.${index}.note`, 'note', 60),
  text(`hero.${index}.photoLabel`, 'label', 40),
  text(`hero.${index}.imageAlt`, 'alt', 140),
  image(`hero.${index}.image`),
]

const RANGE = (count: number) => Array.from({ length: count }, (_, index) => index)

export const landingSections: LandingSection[] = [
  {
    id: 'hero',
    fields: [
      ...RANGE(3).flatMap(HERO_FIELDS),
      text('l.home.heroTabsAria', 'aria'),
      text('l.home.prevSlide', 'aria'),
      text('l.home.nextSlide', 'aria'),
    ],
  },
  {
    id: 'facts',
    fields: [
      text('l.stats.aria', 'aria'),
      text('l.stats.levels', 'value'),
      text('l.stats.levelsLabel', 'label'),
      text('l.stats.placeLabel', 'label'),
      text('l.stats.framework', 'value'),
      text('l.stats.frameworkLabel', 'label'),
      text('l.stats.languages', 'value'),
      text('l.stats.languagesLabel', 'label'),
    ],
  },
  {
    id: 'about',
    fields: [
      text('l.home.aboutSectionTitleLead', 'titleLead'),
      text('l.home.aboutSectionTitleAccent', 'titleAccent'),
      text('l.home.aboutSectionSubtitle', 'subtitle'),
      text('l.home.missionTitle', 'title'),
      long('l.home.missionBody', 'body'),
      text('l.home.differenceTitleLead', 'titleLead'),
      text('l.home.differenceTitleAccent', 'titleAccent'),
      text('l.home.differenceTitleTail', 'title'),
      long('l.home.differenceBody', 'body'),
      ...RANGE(4).flatMap((index) => [
        text(`l.home.differenceItems.${index}.title`, 'title'),
        long(`l.home.differenceItems.${index}.body`, 'body'),
      ]),
    ],
  },
  {
    id: 'showcase',
    fields: [
      text('l.home.showcaseTag', 'tag'),
      text('l.home.showcaseTitle', 'title'),
      text('l.home.showcaseLink', 'cta'),
      text('l.home.showcaseImg1', 'label', 160, 'l.home.showcaseImg1'),
      text('l.home.showcaseImg1Alt', 'alt', 160, 'l.home.showcaseImg1'),
      image('img.showcase.0', 'l.home.showcaseImg1'),
      text('l.home.showcaseImg2Badge', 'badge', 160, 'l.home.showcaseImg2Badge'),
      text('l.home.showcaseImg2Alt', 'alt', 160, 'l.home.showcaseImg2Badge'),
      image('img.showcase.1', 'l.home.showcaseImg2Badge'),
      text('c.common.studentsAlt', 'alt', 160, 'l.home.showcaseImg3Alt'),
      text('l.home.showcaseImg3Alt', 'alt', 160, 'l.home.showcaseImg3Alt'),
      image('img.showcase.2', 'l.home.showcaseImg3Alt'),
      text('l.home.showcaseImg4', 'label', 160, 'l.home.showcaseImg4'),
      text('l.home.showcaseImg4Alt', 'alt', 160, 'l.home.showcaseImg4'),
      image('img.showcase.3', 'l.home.showcaseImg4'),
    ],
  },
  {
    id: 'programs',
    fields: [
      text('l.home.servicesTitle', 'title'),
      ...RANGE(3).flatMap((index) => [
        text(`l.home.service${index + 1}Title`, 'title'),
        long(`l.home.service${index + 1}Body`, 'body'),
        text(`l.home.service${index + 1}Cta`, 'cta'),
      ]),
    ],
  },
  {
    id: 'why',
    fields: [
      text('l.home.whyTitleLead', 'titleLead'),
      text('l.home.whyTitleAccent', 'titleAccent'),
      text('l.home.whySubtitle', 'subtitle'),
      long('l.home.whyBody', 'body'),
      ...RANGE(6).flatMap((index) => [
        text(`l.home.whyItems.${index}.title`, 'title'),
        long(`l.home.whyItems.${index}.body`, 'body'),
      ]),
      text('l.home.whyPanelLabel', 'label'),
      ...RANGE(6).flatMap((index) => [
        text(`l.home.whyPanelItems.${index}.label`, 'label'),
        text(`l.home.whyPanelItems.${index}.value`, 'value'),
      ]),
      text('l.home.whyPanelFoot', 'note'),
    ],
  },
  {
    id: 'journey',
    fields: [
      text('l.home.processTag', 'tag'),
      long('l.home.processTitle', 'title'),
      long('c.courses.methodBody', 'body'),
      long('l.home.processListTitle', 'listTitle'),
      text('l.home.processStepLabel', 'stepLabel'),
      ...RANGE(3).flatMap((index) => [
        text(`c.courses.methods.${index}.title`, 'title'),
        long(`c.courses.methods.${index}.body`, 'body'),
        image(`img.journey.${index}`),
      ]),
      text('l.home.processStep4Title', 'title'),
      long('l.home.processStep4Body', 'body'),
      image('img.journey.3'),
      image('img.journey.main'),
    ],
  },
  {
    id: 'testimonials',
    fields: [
      text('l.home.testimonialsTitle', 'title'),
      text('c.testimonials.title', 'title'),
      long('c.testimonials.body', 'body'),
      long('c.testimonials.honestBody', 'body'),
      text('l.home.testimonialsCta', 'cta'),
      text('l.home.testimonialsAria', 'aria'),
      text('l.home.prevTestimonial', 'aria'),
      text('l.home.nextTestimonial', 'aria'),
      text('l.home.testimonialsPreview', 'note'),
    ],
  },
  {
    id: 'visit',
    fields: [
      text('l.about.locationTag', 'tag'),
      text('c.about.locationTitle', 'title'),
      long('c.about.locationBody', 'body'),
      text('l.about.visitCta', 'cta'),
      text('l.about.mapCta', 'cta'),
      text('p.contact.phoneTitle', 'label'),
      text('p.contact.hoursTitle', 'label'),
      long('p.contact.hoursBody', 'body'),
      text('l.contact.whatsappCta', 'cta'),
    ],
  },
  {
    id: 'faq',
    fields: [
      text('l.home.faqTitle', 'title'),
      ...RANGE(7).flatMap((index) => [
        text(`c.courses.faq.${index}.q`, 'question', 200),
        long(`c.courses.faq.${index}.a`, 'answer'),
      ]),
    ],
  },
  {
    id: 'cta',
    fields: [
      text('l.cta.ready', 'tag'),
      text('c.home.ctaTitle', 'title'),
      long('c.home.ctaBody', 'body'),
      text('l.cta.booking', 'cta'),
      text('l.cta.whatsapp', 'cta'),
    ],
  },
  {
    id: 'nav',
    fields: [
      text('l.nav.aria', 'aria'),
      text('l.nav.brandAria', 'aria'),
      text('l.nav.langsAria', 'aria'),
      text('l.nav.langLabel', 'label'),
      text('l.nav.menuOpen', 'aria'),
      text('l.nav.menuClose', 'aria'),
      text('l.nav.menuAria', 'aria'),
      text('c.common.home', 'label'),
      text('c.common.courses', 'label'),
      text('c.common.about', 'label'),
      text('c.common.stories', 'label'),
      text('c.common.team', 'label'),
      text('c.common.reviews', 'label'),
      text('l.nav.blog', 'label'),
      text('c.common.contact', 'cta'),
    ],
  },
  {
    id: 'footer',
    fields: [
      long('l.footer.tagline', 'intro'),
      text('l.footer.newsletterTitle', 'title'),
      text('l.footer.campusTitle', 'label'),
      text('l.footer.linkLevels', 'linkLabel'),
      text('l.footer.linkStories', 'linkLabel'),
      text('l.footer.linkAbout', 'linkLabel'),
      text('l.footer.linkTeam', 'linkLabel'),
      text('l.footer.linkBlog', 'linkLabel'),
      text('l.footer.linkContact', 'linkLabel'),
      text('l.footer.instagramAria', 'aria'),
      text('l.footer.whatsappAria', 'aria'),
      text('l.footer.rights', 'note'),
      text('l.footer.note', 'note'),
      text('c.common.mapLink', 'cta'),
      text('l.contact.emailPlaceholder', 'label'),
      text('p.blog.emailLabel', 'label'),
      text('p.blog.consent', 'label'),
      text('p.blog.subscribe', 'cta'),
      text('p.blog.newsletterSuccess', 'note'),
      text('p.blog.newsletterDuplicate', 'note'),
      text('p.blog.newsletterDemo', 'note'),
      text('p.blog.requiredEmail', 'note'),
      text('p.blog.invalidEmail', 'note'),
      text('p.blog.consentError', 'note'),
      image('img.footer.plate'),
    ],
  },
  {
    id: 'drawer',
    fields: [
      text('p.contact.formTitle', 'title'),
      long('p.contact.formIntro', 'intro'),
    ],
  },
]

export const landingFieldPaths = landingSections.flatMap((section) => section.fields.map((field) => field.path))

export const landingHeroRoutes = ['/courses', '/contact'] as const
