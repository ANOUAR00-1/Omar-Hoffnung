import type { Locale } from './content'

export type HeroSlide = {
  title: string
  body: string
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
    { title:'Votre allemand ouvre de nouvelles portes.',body:'Des cours vivants et un accompagnement pour avancer en allemand — du premier mot à vos prochains projets.',primary:'Découvrir les cours',primaryTo:'/courses',secondary:'Nous contacter',secondaryTo:'/contact',note:'Apprenez l’allemand à Agadir.',photoLabel:'Des niveaux A1 à B2',imageAlt:'Des apprenants échangent dans une salle de cours lumineuse',image:'classroom' },
    { title:'Progressez du premier mot jusqu’à B2.',body:'Construisez vos bases en allemand et gagnez en aisance, étape après étape.',primary:'Voir les niveaux',primaryTo:'/courses',secondary:'Parler avec un conseiller',secondaryTo:'/contact',note:'Parcours A1, A2, B1 et B2.',photoLabel:'Un pas après l’autre',imageAlt:'Une salle de cours préparée pour apprendre ensemble',image:'lesson' },
    { title:'Un projet pour l’Allemagne commence ici.',body:'Apprenez l’allemand et échangez avec Omars Hoffnung sur les prochaines étapes de votre projet.',primary:'Parlons de votre projet',primaryTo:'/contact',secondary:'Découvrir les cours',secondaryTo:'/courses',note:'Omars Hoffnung · Agadir, Maroc.',photoLabel:'Votre prochaine étape',imageAlt:'Des apprenants travaillent ensemble dans une salle de cours',image:'students' },
  ],
  en: [
    { title:'German can open new doors.',body:'Engaging German classes and guidance to help you move forward—from your first words to your next goals.',primary:'Explore courses',primaryTo:'/courses',secondary:'Get in touch',secondaryTo:'/contact',note:'Learn German in Agadir.',photoLabel:'A1 to B2 levels',imageAlt:'Learners talking together in a bright classroom',image:'classroom' },
    { title:'Move from your first words to B2.',body:'Build your German foundations and grow more confident, one step at a time.',primary:'View course levels',primaryTo:'/courses',secondary:'Talk with an advisor',secondaryTo:'/contact',note:'A1, A2, B1, and B2 pathways.',photoLabel:'One step at a time',imageAlt:'A classroom prepared for learning together',image:'lesson' },
    { title:'Your Germany plan starts here.',body:'Learn German and talk with Omars Hoffnung about the next steps in your plans.',primary:'Talk about your plans',primaryTo:'/contact',secondary:'Explore courses',secondaryTo:'/courses',note:'Omars Hoffnung · Agadir, Morocco.',photoLabel:'Your next step',imageAlt:'Learners working together in a classroom',image:'students' },
  ],
  ar: [
    { title:'الألمانية تفتح لك آفاقاً جديدة.',body:'دروس ألمانية تفاعلية ومرافقة تساعدك على التقدم، من كلماتك الأولى إلى أهدافك القادمة.',primary:'اكتشف الدورات',primaryTo:'/courses',secondary:'تواصل معنا',secondaryTo:'/contact',note:'تعلم الألمانية في أكادير.',photoLabel:'المستويات من A1 إلى B2',imageAlt:'متعلمين يتحدثون معاً في قاعة دراسية مضيئة',image:'classroom' },
    { title:'تقدم من كلماتك الأولى إلى B2.',body:'ابنِ أساسك في الألمانية واكتسب الثقة خطوة بعد أخرى.',primary:'تعرف على المستويات',primaryTo:'/courses',secondary:'تحدث مع مستشار',secondaryTo:'/contact',note:'مسارات A1 وA2 وB1 وB2.',photoLabel:'خطوة بعد خطوة',imageAlt:'قاعة دراسية جاهزة للتعلم معاً',image:'lesson' },
    { title:'خطتك نحو ألمانيا تبدأ من هنا.',body:'تعلم الألمانية وتحدث مع أومارز هوفنونوغ عن الخطوات القادمة لمشروعك.',primary:'تحدث عن خطتك',primaryTo:'/contact',secondary:'اكتشف الدورات',secondaryTo:'/courses',note:'أومارز هوفنونوغ · أكادير، المغرب.',photoLabel:'خطوتك القادمة',imageAlt:'متعلمين يعملون معاً في قاعة دراسية',image:'students' },
  ],
}
