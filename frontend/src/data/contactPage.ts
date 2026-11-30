import type { Locale } from './content'

/**
 * `/contact` interface copy. The page used to hold these strings as inline
 * `locale === 'ar' ? …` ternaries; they live here so the console can edit them
 * and the three languages stay in one place.
 *
 * The address, phone number and WhatsApp link come from Settings, not from
 * this module. The hours shown on the info card are the ones the page has
 * always displayed; confirm them with the school before launch.
 */
export type ContactPageCopy = {
  heroKicker: string
  heroTitleLead: string
  heroTitleEm: string
  heroTitleTail: string
  heroLead: string
  cardVisitLabel: string
  cardCallLabel: string
  cardCallSub: string
  cardWhatsappLabel: string
  cardWhatsappValue: string
  cardWhatsappSub: string
  cardHoursLabel: string
  cardHoursValue: string
  cardHoursSub: string
  ctaTitle: string
  ctaIntro: string
  ctaWhatsapp: string
  ctaCall: string
  ctaNote: string
  panelKicker: string
  panelCallLabel: string
  panelVisitLabel: string
  quickTitle: string
  quickBody: string
  mapFrameTitle: string
  mapHint: string
  mapLock: string
  mapOpen: string
}

export const contactPageCopy: Record<Locale, ContactPageCopy> = {
  fr: {
    heroKicker: 'CONTACTEZ-NOUS',
    heroTitleLead: 'Donnons vie à votre ',
    heroTitleEm: 'Projet',
    heroTitleTail: '',
    heroLead: 'Prêt à échanger sur vos objectifs en allemand ? Contactez notre équipe par téléphone ou sur WhatsApp pour une orientation personnalisée.',
    cardVisitLabel: 'Nous rendre visite',
    cardCallLabel: 'Nous appeler',
    cardCallSub: 'Appel direct',
    cardWhatsappLabel: 'WhatsApp',
    cardWhatsappValue: 'Discuter maintenant',
    cardWhatsappSub: 'Réponse pendant les heures d’ouverture',
    cardHoursLabel: 'Horaires d’ouverture',
    cardHoursValue: 'Lun–Ven : 9h00–18h00',
    cardHoursSub: 'Sam : 9h00–13h00',
    ctaTitle: 'Parlons de votre projet',
    ctaIntro: 'Écrivez-nous sur WhatsApp ou appelez le centre : notre équipe vous répond pendant les heures d’ouverture et vous guide vers le cours qui vous convient.',
    ctaWhatsapp: 'Écrire sur WhatsApp',
    ctaCall: 'Appeler le centre',
    ctaNote: 'Pas de formulaire à remplir : un message WhatsApp ou un appel suffit pour préparer votre inscription.',
    panelKicker: 'INFORMATIONS DE CONTACT',
    panelCallLabel: 'APPELEZ-NOUS',
    panelVisitLabel: 'RENDEZ-NOUS VISITE',
    quickTitle: 'RÉPONSE RAPIDE',
    quickBody: 'Nous répondons aux messages et aux appels pendant les jours ouvrés. Pour une question urgente, le téléphone reste le moyen le plus direct.',
    mapFrameTitle: 'Localisation d’Omars Hoffnung à Agadir',
    mapHint: 'Cliquez pour naviguer sur la carte',
    mapLock: 'Verrouiller la carte',
    mapOpen: 'Ouvrir dans Maps',
  },
  en: {
    heroKicker: 'CONTACT US',
    heroTitleLead: 'Let’s Start Your ',
    heroTitleEm: 'Project',
    heroTitleTail: '',
    heroLead: 'Ready to discuss your German learning goals? Contact our team by phone or on WhatsApp for personalized guidance.',
    cardVisitLabel: 'Visit Us',
    cardCallLabel: 'Call Us',
    cardCallSub: 'Direct call',
    cardWhatsappLabel: 'WhatsApp',
    cardWhatsappValue: 'Chat now',
    cardWhatsappSub: 'Reply during opening hours',
    cardHoursLabel: 'Opening Hours',
    cardHoursValue: 'Mon–Fri: 9:00 AM–6:00 PM',
    cardHoursSub: 'Sat: 9:00 AM–1:00 PM',
    ctaTitle: 'Let’s talk about your plans',
    ctaIntro: 'Message us on WhatsApp or call the center: our team replies during opening hours and helps you find the right course.',
    ctaWhatsapp: 'Message on WhatsApp',
    ctaCall: 'Call the center',
    ctaNote: 'No form to fill in: a WhatsApp message or a call is all you need to get started.',
    panelKicker: 'CONTACT INFORMATION',
    panelCallLabel: 'CALL US',
    panelVisitLabel: 'VISIT US',
    quickTitle: 'QUICK RESPONSE',
    quickBody: 'We answer messages and calls on business days. For urgent questions, calling is the quickest way to reach us.',
    mapFrameTitle: 'Omars Hoffnung Agadir location',
    mapHint: 'Click map to navigate',
    mapLock: 'Lock map',
    mapOpen: 'Open in Google Maps',
  },
  ar: {
    heroKicker: 'تواصل معنا',
    heroTitleLead: 'لنتحدث عن ',
    heroTitleEm: 'مشروعك',
    heroTitleTail: '',
    heroLead: 'هل ترغب في مناقشة أهدافك في تعلم الألمانية؟ تواصل مع فريقنا عبر الهاتف أو واتساب للحصول على إرشاد مناسب.',
    cardVisitLabel: 'زيارتنا',
    cardCallLabel: 'اتصل بنا',
    cardCallSub: 'اتصال مباشر',
    cardWhatsappLabel: 'واتساب',
    cardWhatsappValue: 'تحدث الآن',
    cardWhatsappSub: 'رد خلال أوقات العمل',
    cardHoursLabel: 'أوقات العمل',
    cardHoursValue: 'الإثنين–الجمعة: 9:00–18:00',
    cardHoursSub: 'السبت: 9:00–13:00',
    ctaTitle: 'لنتحدث عن مشروعك',
    ctaIntro: 'راسلنا على واتساب أو اتصل بالمركز: يجيبك فريقنا خلال أوقات العمل ويساعدك في اختيار الدورة المناسبة.',
    ctaWhatsapp: 'راسلنا على واتساب',
    ctaCall: 'اتصل بالمركز',
    ctaNote: 'لا حاجة لملء أي نموذج: رسالة واتساب أو اتصال هاتفي يكفي لبدء التسجيل.',
    panelKicker: 'معلومات التواصل',
    panelCallLabel: 'اتصل بنا',
    panelVisitLabel: 'العنوان',
    quickTitle: 'رد سريع',
    quickBody: 'نجيب على الرسائل والاتصالات خلال أيام العمل. للأسئلة العاجلة، يبقى الاتصال الهاتفي أسرع وسيلة.',
    mapFrameTitle: 'موقع أومارز هوفنونوغ في أكادير',
    mapHint: 'انقر لتفعيل الخريطة والتكبير',
    mapLock: 'إنهاء التفاعل',
    mapOpen: 'فتح في خرائط جوجل',
  },
}
