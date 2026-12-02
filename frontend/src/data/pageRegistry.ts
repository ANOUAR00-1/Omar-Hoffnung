/**
 * The editable surface of the public site, page by page.
 *
 * Each field names a dotted path the override store keys on, the role the
 * console labels it with, and the kind of input it needs. Paths are prefixed by
 * where the authored value lives: `l.` landingCopy, `c.` content, `p.` phase4,
 * `k.` course details, `s.` student stories, `v.` video testimonials,
 * `hero.` the hero slides, `img.` image slots.
 *
 * Structure (how many cards a section renders, where a button links) is a code
 * decision and deliberately not editable from the console.
 *
 * Only paths that exist in the authored modules today are listed here. Copy
 * still written inline in a page component is registered when it moves into a
 * data module, so the registry test can prove every field edits something.
 */

export type LandingFieldKind = 'text' | 'textarea' | 'image' | 'select'

export type LandingRole =
  | 'title' | 'titleLead' | 'titleAccent' | 'subtitle' | 'body' | 'intro' | 'listTitle'
  | 'cta' | 'ctaTarget' | 'tag' | 'note' | 'label' | 'linkLabel' | 'value' | 'alt' | 'image'
  | 'question' | 'answer' | 'aria' | 'badge' | 'stepLabel'
  | 'placeholder' | 'error'

export type CopyField = {
  path: string
  role: LandingRole
  kind: LandingFieldKind
  max: number
  group?: string
  /** Authored blank on purpose: the registry test must not demand a value. */
  allowEmpty?: boolean
}

export type PageSectionDef = {
  id: string
  fields: CopyField[]
  /** The operator cannot hide this section. */
  required?: boolean
  /** Where a pinned section sits in the page order. */
  pin?: 'first' | 'last'
  /** Hidden until the operator saves a layout, e.g. demo-only content. */
  defaultHidden?: boolean
}

export type PageId =
  | 'home' | 'about' | 'courses' | 'stories' | 'team' | 'testimonials'
  | 'blog' | 'blogPost' | 'contact' | 'notFound' | 'chrome'

export type PageDef = {
  id: PageId
  /** Route the page renders at. Chrome has none: it applies everywhere. */
  route: string | null
  sections: PageSectionDef[]
}

/** Fixed destinations for hero buttons. Free-text links stay out of the console. */
export const publicRoutes = [
  '/', '/about', '/courses', '/stories', '/team', '/testimonials', '/blog', '/contact',
] as const

const text = (path: string, role: LandingRole, max = 160, group?: string, allowEmpty = false): CopyField =>
  ({ path, role, kind: 'text', max, group, allowEmpty })

const long = (path: string, role: LandingRole, max = 700): CopyField =>
  ({ path, role, kind: 'textarea', max })

const image = (path: string, group?: string): CopyField =>
  ({ path, role: 'image', kind: 'image', max: 400, group })

const RANGE = (count: number) => Array.from({ length: count }, (_, index) => index)

const HERO_FIELDS = (index: number): CopyField[] => [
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

const COURSE_LEVELS = ['A1', 'A2', 'B1', 'B2'] as const
const COURSE_CARDS = ['certification', 'duration', 'schedule', 'pricing'] as const

/** Portrait video plates shared by the homepage and the testimonials page. */
const videoFields = (): CopyField[] => [
  text('v.header.kicker', 'tag', 60),
  text('v.header.title', 'title', 90),
  long('v.header.subtitle', 'subtitle', 320),
  text('v.header.closeLabel', 'aria', 60),
  long('v.header.placeholderBody', 'body', 240),
  ...RANGE(4).flatMap((index) => [
    // Empty until the school adds a real testimonial: no invented students.
    text(`v.entries.${index}.name`, 'title', 80, undefined, true),
    text(`v.entries.${index}.level`, 'badge', 60, undefined, true),
    // A full YouTube link (Shorts included) is longer than an ID; the video
    // editors normalize it to the 11-char ID on blur.
    text(`v.entries.${index}.youtubeId`, 'value', 400, undefined, true),
    image(`img.video.${index}`),
  ]),
]

export const pageDefinitions: PageDef[] = [
  {
    id: 'home',
    route: '/',
    sections: [
      {
        id: 'hero',
        // The banner opens every page; composition can move everything after it.
        required: true,
        pin: 'first',
        fields: [
          text('c.home.kicker', 'tag', 60),
          ...RANGE(3).flatMap(HERO_FIELDS),
          text('l.home.prevSlide', 'aria'),
          text('l.home.nextSlide', 'aria'),
        ],
      },
      {
        id: 'metrics',
        fields: [
          text('l.metrics.aria', 'aria'),
          ...RANGE(4).flatMap((index) => [
            text(`l.metrics.items.${index}.value`, 'value', 12),
            text(`l.metrics.items.${index}.suffix`, 'value', 4),
            text(`l.metrics.items.${index}.label`, 'label', 60),
          ]),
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
          text('l.home.differenceTitleTail', 'title', 160, undefined, true),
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
        id: 'course-prospectus',
        fields: [
          text('k.courseInfo.kicker', 'tag', 80),
          text('k.courseInfo.titleLead', 'titleLead', 60),
          text('k.courseInfo.titleAccent', 'titleAccent', 60),
          long('k.courseInfo.subtitle', 'subtitle', 320),
          text('k.courseInfo.pricePeriod', 'value', 20),
          ...COURSE_LEVELS.flatMap((level) => [
            text(`k.courseInfo.levels.${level}.badge`, 'badge', 60),
            text(`k.courseInfo.levels.${level}.title`, 'title', 90),
            long(`k.courseInfo.levels.${level}.outcome`, 'body', 320),
            ...COURSE_CARDS.flatMap((card) => [
              text(`k.courseInfo.levels.${level}.cards.${card}.label`, 'label', 40),
              text(`k.courseInfo.levels.${level}.cards.${card}.value`, 'value', 120),
              text(`k.courseInfo.levels.${level}.cards.${card}.subtext`, 'note', 160),
            ]),
          ]),
          text('k.courseInfo.featuresLabel', 'label', 40),
          ...RANGE(3).map((index) => long(`k.courseInfo.features.${index}`, 'body', 200)),
          text('k.courseInfo.cta', 'cta', 60),
        ],
      },
      {
        id: 'group-schedules',
        fields: [
          text('k.schedules.kicker', 'tag', 80),
          text('k.schedules.titleLead', 'titleLead', 60),
          text('k.schedules.titleAccent', 'titleAccent', 60),
          long('k.schedules.subtitle', 'subtitle', 320),
          text('k.schedules.labels.rhythm', 'label', 40),
          text('k.schedules.labels.duration', 'label', 40),
          text('k.schedules.labels.capacity', 'label', 40),
          text('k.schedules.labels.daysAria', 'aria', 60),
          ...RANGE(4).flatMap((index) => [
            text(`k.schedules.cohorts.${index}.time`, 'value', 24),
            text(`k.schedules.cohorts.${index}.periodTag`, 'tag', 40),
            text(`k.schedules.cohorts.${index}.title`, 'title', 90),
            text(`k.schedules.cohorts.${index}.audience`, 'label', 120),
            long(`k.schedules.cohorts.${index}.description`, 'body', 320),
            text(`k.schedules.cohorts.${index}.rhythm`, 'label', 80),
            text(`k.schedules.cohorts.${index}.duration`, 'label', 80),
            text(`k.schedules.cohorts.${index}.capacity`, 'value', 40),
            text(`k.schedules.cohorts.${index}.status`, 'badge', 60),
            ...RANGE(5).map((day) => text(`k.schedules.cohorts.${index}.days.${day}`, 'label', 12)),
            text(`k.schedules.cohorts.${index}.cta`, 'cta', 60),
          ]),
          long('k.schedules.note', 'note', 320),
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
        id: 'video-testimonials',
        // Honesty lives in the component: the band renders only when an entry
        // has a real youtubeId. It must not also be hidden by the layout, or a
        // real clip would stay invisible until an operator touched the page.
        fields: videoFields(),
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
        required: true,
        pin: 'last',
        fields: [
          text('l.cta.ready', 'tag'),
          text('c.home.ctaTitle', 'title'),
          long('c.home.ctaBody', 'body'),
          text('l.cta.booking', 'cta'),
          text('l.cta.whatsapp', 'cta'),
        ],
      },
    ],
  },
  {
    id: 'about',
    route: '/about',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('l.about.heroKicker', 'tag', 60),
          text('c.about.title', 'title', 90),
          long('c.about.body', 'body', 320),
          text('l.about.heroPrimary', 'cta', 40),
          text('l.about.heroSecondary', 'cta', 40),
          image('img.about.hero'),
        ],
      },
      {
        id: 'story',
        fields: [
          text('l.about.storyTag', 'tag'),
          text('c.about.storyTitle', 'title'),
          long('c.about.storyBody', 'body'),
          long('c.home.aboutBody', 'body'),
          text('c.common.groupAlt', 'alt', 160),
          image('img.about.story'),
        ],
      },
      {
        id: 'values',
        fields: [
          text('l.about.valuesTag', 'tag'),
          text('c.about.valuesTitle', 'title'),
          ...RANGE(3).flatMap((index) => [
            text(`c.about.values.${index}.title`, 'title'),
            long(`c.about.values.${index}.body`, 'body'),
          ]),
        ],
      },
      {
        id: 'campus',
        fields: [
          text('l.about.locationTag', 'tag'),
          text('c.about.locationTitle', 'title'),
          long('c.about.locationBody', 'body'),
          text('l.about.visitCta', 'cta'),
          text('l.about.mapCta', 'cta'),
        ],
      },
      {
        id: 'cta',
        required: true,
        pin: 'last',
        fields: [
          text('l.about.finalTag', 'tag'),
          text('l.about.finalTitle', 'title'),
          text('l.cta.courses', 'cta'),
          text('l.cta.booking', 'cta'),
        ],
      },
    ],
  },
  {
    id: 'courses',
    route: '/courses',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('l.courses.heroKicker', 'tag', 60),
          text('c.courses.title', 'title', 90),
          long('c.courses.body', 'body', 320),
          text('l.courses.heroPrimary', 'cta', 40),
          text('l.courses.heroSecondary', 'cta', 40),
          image('img.courses.hero'),
        ],
      },
      {
        id: 'levels',
        fields: [
          text('l.courses.levelsTag', 'tag'),
          text('c.courses.levelTitle', 'title'),
          long('c.courses.levelBody', 'body'),
          text('l.courses.levelCta', 'cta'),
        ],
      },
      {
        id: 'method',
        fields: [
          text('l.courses.methodTitle', 'title'),
          long('c.courses.methodBody', 'body'),
          ...RANGE(3).flatMap((index) => [
            text(`c.courses.methods.${index}.title`, 'title'),
            long(`c.courses.methods.${index}.body`, 'body'),
          ]),
        ],
      },
      {
        id: 'faq',
        fields: [
          text('l.courses.faqTitle', 'title'),
          ...RANGE(7).flatMap((index) => [
            text(`c.courses.faq.${index}.q`, 'question', 200),
            long(`c.courses.faq.${index}.a`, 'answer'),
          ]),
        ],
      },
      {
        id: 'cta',
        required: true,
        pin: 'last',
        fields: [
          text('l.courses.finalTag', 'tag'),
          text('l.courses.finalTitle', 'title'),
          text('l.cta.booking', 'cta'),
          text('l.cta.whatsapp', 'cta'),
        ],
      },
    ],
  },
  {
    id: 'stories',
    route: '/stories',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('l.stories.heroKicker', 'tag', 60),
          text('s.stories.heroTitle', 'title', 90),
          long('s.stories.heroSubtitle', 'body', 320),
          text('l.stories.heroPrimary', 'cta', 40),
          text('l.stories.heroSecondary', 'cta', 40),
          image('img.stories.hero'),
        ],
      },
      {
        id: 'catalog',
        fields: [
          text('s.stories.discoverTitle', 'title', 90),
          long('s.stories.discoverSubtitle', 'subtitle', 320),
          text('s.stories.emptyLabel', 'note', 160),
          text('s.stories.journeyBtnLabel', 'cta', 60),
          text('s.stories.modalTitle', 'title', 90),
          text('s.stories.modalStartLabel', 'label', 80),
          text('s.stories.modalAchievementLabel', 'label', 80),
          text('s.stories.modalDestinationLabel', 'label', 80),
          text('s.stories.modalAdviceLabel', 'label', 80),
          text('s.stories.modalCta', 'cta', 80),
          text('s.stories.modalClose', 'aria', 40),
        ],
      },
      {
        id: 'community',
        fields: [
          text('l.stories.socialTag', 'tag'),
          text('c.stories.socialTitle', 'title'),
          long('c.stories.socialBody', 'body'),
          text('l.stories.socialCta', 'cta'),
          text('c.common.studentsAlt', 'alt', 160),
          image('img.stories.social'),
        ],
      },
      {
        id: 'cta',
        required: true,
        pin: 'last',
        fields: [
          text('l.stories.finalTag', 'tag'),
          text('l.stories.finalTitle', 'title'),
        ],
      },
    ],
  },
  {
    id: 'team',
    route: '/team',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('l.team.heroKicker', 'tag', 60),
          text('c.team.title', 'title', 90),
          long('c.team.body', 'body', 320),
          text('l.team.heroPrimary', 'cta', 40),
          text('l.team.heroSecondary', 'cta', 40),
          image('img.team.hero'),
        ],
      },
      {
        id: 'grid',
        fields: [
          text('l.team.listTag', 'tag'),
          text('l.team.listTitle', 'title'),
          text('c.team.supportTitle', 'title'),
          ...RANGE(3).flatMap((index) => [
            text(`c.team.supports.${index}.title`, 'title'),
            long(`c.team.supports.${index}.body`, 'body'),
          ]),
          text('c.team.noteTitle', 'title'),
          long('c.team.noteBody', 'body'),
        ],
      },
      {
        id: 'cta',
        required: true,
        pin: 'last',
        fields: [
          text('l.team.finalTag', 'tag'),
          text('l.team.finalTitle', 'title'),
        ],
      },
    ],
  },
  {
    id: 'testimonials',
    route: '/testimonials',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('l.testimonials.heroKicker', 'tag', 60),
          text('c.testimonials.title', 'title', 90),
          long('c.testimonials.body', 'body', 320),
          text('l.testimonials.heroPrimary', 'cta', 40),
          text('l.testimonials.heroSecondary', 'cta', 40),
          image('img.testimonials.hero'),
        ],
      },
      {
        id: 'reviews',
        fields: [
          text('l.testimonials.listTag', 'tag'),
          text('l.testimonials.listTitle', 'title'),
          text('l.testimonials.ratingAria', 'aria'),
          text('c.testimonials.honestTitle', 'title'),
          long('c.testimonials.honestBody', 'body'),
        ],
      },
      {
        id: 'video',
        fields: videoFields(),
      },
      {
        id: 'cta',
        required: true,
        pin: 'last',
        fields: [
          text('l.testimonials.finalTag', 'tag'),
          text('l.testimonials.finalTitle', 'title'),
        ],
      },
    ],
  },
  {
    id: 'blog',
    route: '/blog',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('l.blog.heroKicker', 'tag', 60),
          text('p.blog.title', 'title', 90),
          long('p.blog.intro', 'intro', 320),
          text('l.blog.heroPrimary', 'cta', 40),
          text('l.blog.heroSecondary', 'cta', 40),
          image('img.blog.hero'),
        ],
      },
      {
        id: 'articles',
        fields: [
          text('p.blog.searchLabel', 'label'),
          text('p.blog.searchPlaceholder', 'label', 120),
          text('p.blog.categoryLabel', 'label'),
          text('p.blog.allCategories', 'label', 80),
          text('p.blog.featuredLabel', 'badge', 60),
          text('p.blog.articlesTitle', 'title'),
          text('p.blog.readArticle', 'cta', 60),
          text('p.blog.readMinutes', 'note', 40),
          text('p.blog.noResults', 'note'),
          long('p.blog.noResultsBody', 'note', 320),
          text('p.blog.resetSearch', 'cta', 80),
          text('p.blog.previous', 'cta', 40),
          text('p.blog.next', 'cta', 40),
          text('p.blog.page', 'label', 40),
        ],
      },
    ],
  },
  {
    id: 'blogPost',
    route: '/blog/:slug',
    sections: [
      {
        id: 'article-hero',
        required: true,
        pin: 'first',
        fields: [
          text('p.blog.detailBreadcrumb', 'label', 40),
          text('p.blog.readMinutes', 'note', 40),
          text('p.blog.backToBlog', 'cta', 60),
        ],
      },
      {
        id: 'article-body',
        fields: [
          text('p.blog.share', 'label', 40),
          text('p.blog.copyLink', 'cta', 60),
          text('p.blog.linkCopied', 'note', 80),
          text('p.blog.linkCopyFailed', 'note', 120),
        ],
      },
      {
        id: 'related',
        fields: [
          text('p.blog.related', 'title', 80),
        ],
      },
    ],
  },
  {
    id: 'contact',
    route: '/contact',
    sections: [
      {
        id: 'hero',
        required: true,
        pin: 'first',
        fields: [
          text('q.contact.heroKicker', 'tag', 60),
          text('q.contact.heroTitleLead', 'title', 60),
          text('q.contact.heroTitleEm', 'titleAccent', 40),
          text('q.contact.heroTitleTail', 'title', 60, undefined, true),
          long('q.contact.heroLead', 'body', 320),
          image('img.contact.hero'),
        ],
      },
      {
        id: 'info-cards',
        fields: [
          text('q.contact.cardVisitLabel', 'label', 60),
          text('q.contact.cardCallLabel', 'label', 60),
          text('q.contact.cardCallSub', 'note', 80),
          text('q.contact.cardWhatsappLabel', 'label', 60),
          text('q.contact.cardWhatsappValue', 'value', 80),
          text('q.contact.cardWhatsappSub', 'note', 80),
          text('q.contact.cardHoursLabel', 'label', 60),
          text('q.contact.cardHoursValue', 'value', 80),
          text('q.contact.cardHoursSub', 'note', 80),
        ],
      },
      {
        id: 'direct',
        fields: [
          text('q.contact.ctaTitle', 'title', 90),
          long('q.contact.ctaIntro', 'intro', 320),
          text('q.contact.ctaWhatsapp', 'cta', 60),
          text('q.contact.ctaCall', 'cta', 60),
          long('q.contact.ctaNote', 'note', 240),
          text('q.contact.panelKicker', 'tag', 60),
          text('q.contact.panelCallLabel', 'label', 60),
          text('q.contact.panelVisitLabel', 'label', 60),
          text('q.contact.quickTitle', 'title', 60),
          long('q.contact.quickBody', 'body', 260),
        ],
      },
      {
        id: 'map',
        fields: [
          text('q.contact.mapFrameTitle', 'aria', 100),
          text('q.contact.mapHint', 'note', 80),
          text('q.contact.mapLock', 'cta', 60),
          text('q.contact.mapOpen', 'cta', 60),
        ],
      },
      {
        id: 'faq',
        fields: [
          text('p.contact.faqTitle', 'title', 80),
          // All three languages carry the same five questions.
          ...RANGE(5).flatMap((index) => [
            text(`p.contact.faq.${index}.question`, 'question', 200),
            long(`p.contact.faq.${index}.answer`, 'answer'),
          ]),
        ],
      },
    ],
  },
  {
    id: 'notFound',
    route: null,
    sections: [
      {
        id: 'message',
        required: true,
        fields: [
          text('l.notFound.kicker', 'tag', 60),
          text('c.common.notFound', 'title', 90),
          text('c.common.homeLink', 'cta', 60),
        ],
      },
    ],
  },
  {
    id: 'chrome',
    route: null,
    sections: [
      {
        id: 'nav',
        required: true,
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
        required: true,
        fields: [
          long('l.footer.tagline', 'intro'),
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
          image('img.footer.plate'),
        ],
      },
      {
        id: 'drawer',
        required: true,
        fields: [
          text('q.contact.ctaTitle', 'title'),
          long('q.contact.ctaIntro', 'intro'),
        ],
      },
    ],
  },
]

export function pageById(id: PageId): PageDef | undefined {
  return pageDefinitions.find((page) => page.id === id)
}

export function pageByRoute(route: string): PageDef | undefined {
  return pageDefinitions.find((page) => page.route === route)
}

/**
 * A real, directly openable public URL for a page. Shared chrome, the 404 page
 * and blog articles have no such URL, so the console must not offer a fake
 * preview link for them.
 */
export function previewPath(page: PageDef): string | null {
  if (!page.route || page.route.includes(':')) return null
  return page.route
}
