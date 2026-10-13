import type { Locale } from './content'

// One run of hero lead copy. `highlight` marks the phrase that gets the
// accent block, mirroring the full-bleed hero's signature treatment.
export type HeroBodyPart = { text: string; highlight?: boolean }

export type HeroSlide = {
  /** First headline line — renders in white. */
  titleLead: string
  /** Second headline line — renders in the brand accent. */
  titleAccent: string
  body: HeroBodyPart[]
  primary: string
  primaryTo: '/courses' | '/contact'
  secondary: string
  secondaryTo: '/courses' | '/contact'
  note: string
  photoLabel: string
  imageAlt: string
  image: 'classroom' | 'lesson' | 'students'
}

export const heroSlides: Record<Locale, HeroSlide[]> = {
  fr: [
    {
      titleLead: 'Votre allemand',
      titleAccent: 'ouvre de nouvelles portes.',
      body: [
        { text: 'Des cours vivants et ' },
        { text: 'un accompagnement humain', highlight: true },
        { text: ' pour avancer en allemand, du premier mot à vos prochains projets. À Agadir, notre équipe vous écoute, vous oriente vers le niveau adapté et reste à vos côtés à chaque étape de votre apprentissage.' },
      ],
      primary: 'Découvrir les cours', primaryTo: '/courses',
      secondary: 'Nous contacter', secondaryTo: '/contact',
      note: 'Apprenez l’allemand à Agadir.',
      photoLabel: 'Niveaux A1 à B2',
      imageAlt: 'Des apprenants échangent dans une salle de cours lumineuse',
      image: 'classroom',
    },
    {
      titleLead: 'Progressez',
      titleAccent: 'du premier mot jusqu’à B2.',
      body: [
        { text: 'Construisez vos bases ' },
        { text: 'étape après étape', highlight: true },
        { text: ' et gagnez en aisance en allemand. Un parcours structuré de A1 à B2, avec des cours concrets et des mises en situation pour utiliser la langue au quotidien — et avancer vers vos études, votre travail ou vos projets.' },
      ],
      primary: 'Voir les niveaux', primaryTo: '/courses',
      secondary: 'Parler avec un conseiller', secondaryTo: '/contact',
      note: 'Parcours A1, A2, B1 et B2.',
      photoLabel: 'Un pas après l’autre',
      imageAlt: 'Une salle de cours préparée pour apprendre ensemble',
      image: 'lesson',
    },
    {
      titleLead: 'Un projet pour l’Allemagne',
      titleAccent: 'commence ici.',
      body: [
        { text: 'Apprenez l’allemand et échangez avec Omars Hoffnung sur ' },
        { text: 'les prochaines étapes', highlight: true },
        { text: ' de votre projet. Que vous visiez les études, le travail ou une nouvelle vie en Allemagne, nous vous aidons à y voir clair et à choisir le parcours qui vous ressemble.' },
      ],
      primary: 'Parlons de votre projet', primaryTo: '/contact',
      secondary: 'Découvrir les cours', secondaryTo: '/courses',
      note: 'Omars Hoffnung · Agadir, Maroc.',
      photoLabel: 'Votre prochaine étape',
      imageAlt: 'Des apprenants travaillent ensemble dans une salle de cours',
      image: 'students',
    },
  ],
  en: [
    {
      titleLead: 'German can',
      titleAccent: 'open new doors.',
      body: [
        { text: 'Engaging classes and ' },
        { text: 'guidance from real people', highlight: true },
        { text: ' — from your first words to your next goals. In Agadir, our team listens to your plans, points you to the right level, and stays by your side at every step of your German journey.' },
      ],
      primary: 'Explore courses', primaryTo: '/courses',
      secondary: 'Get in touch', secondaryTo: '/contact',
      note: 'Learn German in Agadir.',
      photoLabel: 'A1 to B2 levels',
      imageAlt: 'Learners talking together in a bright classroom',
      image: 'classroom',
    },
    {
      titleLead: 'Move forward',
      titleAccent: 'from your first words to B2.',
      body: [
        { text: 'Build your foundations ' },
        { text: 'one step at a time', highlight: true },
        { text: ' and grow more confident in German. A structured path from A1 to B2, with practical lessons and real-life practice you can use every day — and steady progress toward your studies, your work, or your plans abroad.' },
      ],
      primary: 'View course levels', primaryTo: '/courses',
      secondary: 'Talk with an advisor', secondaryTo: '/contact',
      note: 'A1, A2, B1, and B2 pathways.',
      photoLabel: 'One step at a time',
      imageAlt: 'A classroom prepared for learning together',
      image: 'lesson',
    },
    {
      titleLead: 'Your Germany plan',
      titleAccent: 'starts here.',
      body: [
        { text: 'Learn German and talk with Omars Hoffnung about ' },
        { text: 'your next steps', highlight: true },
        { text: '. Whether you are planning to study, work, or build a new life in Germany, we help you see the way forward clearly and choose the path that fits your goals.' },
      ],
      primary: 'Talk about your plans', primaryTo: '/contact',
      secondary: 'Explore courses', secondaryTo: '/courses',
      note: 'Omars Hoffnung · Agadir, Morocco.',
      photoLabel: 'Your next step',
      imageAlt: 'Learners working together in a classroom',
      image: 'students',
    },
  ],
  ar: [
    {
      titleLead: 'الألمانية',
      titleAccent: 'تفتح لك آفاقاً جديدة.',
      body: [
        { text: 'دروس تفاعلية و' },
        { text: ' مرافقة إنسانية', highlight: true },
        { text: ' تساعدك على التقدم، من كلماتك الأولى إلى أهدافك القادمة. في أكادير، يستمع إليك فريقنا ويوجهك إلى المستوى المناسب ويبقى إلى جانبك في كل خطوة من رحلتك مع الألمانية.' },
      ],
      primary: 'اكتشف الدورات', primaryTo: '/courses',
      secondary: 'تواصل معنا', secondaryTo: '/contact',
      note: 'تعلم الألمانية في أكادير.',
      photoLabel: 'المستويات من A1 إلى B2',
      imageAlt: 'متعلمين يتحدثون معاً في قاعة دراسية مضيئة',
      image: 'classroom',
    },
    {
      titleLead: 'تقدم',
      titleAccent: 'من كلماتك الأولى إلى B2.',
      body: [
        { text: 'ابنِ أساسك ' },
        { text: 'خطوة بعد خطوة', highlight: true },
        { text: ' واكتسب الثقة في الألمانية. مسار منظم من A1 إلى B2، مع دروس عملية وتدريبات من الحياة اليومية تستخدمها منذ اليوم الأول — وتتقدم بثبات نحو دراستك أو عملك أو خططك في الخارج.' },
      ],
      primary: 'تعرف على المستويات', primaryTo: '/courses',
      secondary: 'تحدث مع مستشار', secondaryTo: '/contact',
      note: 'مسارات A1 وA2 وB1 وB2.',
      photoLabel: 'خطوة بعد خطوة',
      imageAlt: 'قاعة دراسية جاهزة للتعلم معاً',
      image: 'lesson',
    },
    {
      titleLead: 'خطتك نحو ألمانيا',
      titleAccent: 'تبدأ من هنا.',
      body: [
        { text: 'تعلم الألمانية وتحدث مع أومارز هوفنونوغ عن ' },
        { text: 'خطواتك القادمة', highlight: true },
        { text: '. سواء كنت تخطط للدراسة أو العمل أو بناء حياة جديدة في ألمانيا، نساعدك على رؤية الطريق بوضوح واختيار المسار الذي يناسب أهدافك.' },
      ],
      primary: 'تحدث عن خطتك', primaryTo: '/contact',
      secondary: 'اكتشف الدورات', secondaryTo: '/courses',
      note: 'أومارز هوفنونوغ · أكادير، المغرب.',
      photoLabel: 'خطوتك القادمة',
      imageAlt: 'متعلمين يعملون معاً في قاعة دراسية',
      image: 'students',
    },
  ],
}
