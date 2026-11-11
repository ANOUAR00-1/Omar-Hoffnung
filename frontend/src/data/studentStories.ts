import type { Locale } from './content'

export interface StudentStory {
  id: string
  name: string
  category: 'ausbildung' | 'studienkolleg' | 'visa' | 'work'
  categoryLabel: Record<Locale, string>
  role: Record<Locale, string>
  city: string
  image: string
  quote: Record<Locale, string>
  journey: Record<
    Locale,
    {
      startLevel: string
      achievement: string
      destination: string
      advice: string
    }
  >
}

export const studentStoriesHeaderData: Record<
  Locale,
  {
    kicker: string
    heroTitle: string
    heroSubtitle: string
    heroPillars: string[]
    discoverTitle: string
    discoverSubtitle: string
    emptyLabel: string
    journeyBtnLabel: string
    modalTitle: string
    modalStartLabel: string
    modalAchievementLabel: string
    modalDestinationLabel: string
    modalAdviceLabel: string
    modalCta: string
    modalClose: string
  }
> = {
  fr: {
    kicker: 'Succès Étudiants · Omars Hoffnung',
    heroTitle: 'Du Maroc vers l’Allemagne',
    heroSubtitle:
      'De véritables parcours d’apprenants ayant débuté leur apprentissage de l’allemand à Omars Hoffnung à Agadir — aujourd’hui installés en Allemagne pour étudier, travailler ou suivre une formation Ausbildung.',
    heroPillars: ['Ausbildung', 'Studienkolleg', 'Visa Étudiant', 'Contrat de Travail'],
    discoverTitle: 'Découvrez Nos Étudiants',
    discoverSubtitle:
      'Ils ont commencé chez Omars Hoffnung à Agadir. Aujourd’hui, ils construisent leur avenir en Allemagne.',
    emptyLabel: 'Aucun parcours d’apprenant à afficher pour le moment.',
    journeyBtnLabel: 'Parcours Omars Hoffnung',
    modalTitle: 'Parcours d’Apprenant Réussi',
    modalStartLabel: 'Point de départ à Agadir',
    modalAchievementLabel: 'Certification & Visa',
    modalDestinationLabel: 'Destination en Allemagne',
    modalAdviceLabel: 'Conseil aux futurs apprenants',
    modalCta: 'Commencer mon parcours en allemand',
    modalClose: 'Fermer',
  },
  en: {
    kicker: 'Student Stories · Omars Hoffnung',
    heroTitle: 'From Morocco to Germany',
    heroSubtitle:
      'Real student journeys that began their German learning with Omars Hoffnung in Agadir — now based in Germany to study, work or complete Ausbildung training.',
    heroPillars: ['Ausbildung', 'Studienkolleg', 'Student Visa', 'Work Contract'],
    discoverTitle: 'Discover Our Students',
    discoverSubtitle:
      'They started at Omars Hoffnung in Agadir. Today, they are building their future in Germany.',
    emptyLabel: 'No learner journeys to show yet.',
    journeyBtnLabel: 'Omars Hoffnung Journey',
    modalTitle: 'Learner Success Story',
    modalStartLabel: 'Starting Point in Agadir',
    modalAchievementLabel: 'Certification & Visa',
    modalDestinationLabel: 'Destination in Germany',
    modalAdviceLabel: 'Advice for Future Learners',
    modalCta: 'Start My German Journey',
    modalClose: 'Close',
  },
  ar: {
    kicker: 'قصص نجاح الطلاب · أومارز هوفنونوغ',
    heroTitle: 'من المغرب إلى ألمانيا',
    heroSubtitle:
      'رحلات حقيقية لطلاب بدأوا تعلم اللغة الألمانية في أومارز هوفنونوغ بأكادير — واليوم في ألمانيا للدراسة أو التكوين المهني (أوسبيلدونغ) أو العمل.',
    heroPillars: ['أوسبيلدونغ', 'شتودينكوليج', 'تأشيرة دراسية', 'عقد عمل'],
    discoverTitle: 'اكتشف طلابنا الناجحين',
    discoverSubtitle:
      'بدأوا مسارهم في أومارز هوفنونوغ بأكادير. واليوم، يبنون مستقبلهم المهني والأكاديمي في ألمانيا.',
    emptyLabel: 'لا توجد رحلات للعرض بعد.',
    journeyBtnLabel: 'رحلة أومارز هوفنونوغ',
    modalTitle: 'قصة نجاح الطالب',
    modalStartLabel: 'نقطة الانطلاق في أكادير',
    modalAchievementLabel: 'الشهادة والتأشيرة',
    modalDestinationLabel: 'الوجهة في ألمانيا',
    modalAdviceLabel: 'نصيحة للمتعلمين الجدد',
    modalCta: 'ابدأ رحلتي في تعلم الألمانية',
    modalClose: 'إغلاق',
  },
}
