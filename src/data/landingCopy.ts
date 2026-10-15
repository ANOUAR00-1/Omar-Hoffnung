import type { Locale } from './content'

// UI chrome for the public "Swiss editorial" pages: kickers, section tags,
// button labels, aria strings and empty states. Long-form marketing copy lives
// in content.ts (the school's voice) and phase4.ts (blog & contact); this file
// only holds the interface layer around it — in all three languages.
export type LandingCopy = {
  nav: {
    aria: string
    brandAria: string
    langsAria: string
    langLabel: string
    blog: string
    menuOpen: string
    menuClose: string
    menuAria: string
  }
  footer: {
    tagline: string
    programsTitle: string
    schoolTitle: string
    campusTitle: string
    linkLevels: string
    linkExam: string
    linkStories: string
    linkReviews: string
    linkAbout: string
    linkTeam: string
    linkBlog: string
    linkContact: string
    linkSupport: string
    instagramAria: string
    whatsappAria: string
    rights: string
    note: string
  }
  stats: {
    aria: string
    levels: string
    levelsLabel: string
    place: string
    placeLabel: string
    framework: string
    frameworkLabel: string
    languages: string
    languagesLabel: string
  }
  cta: {
    ready: string
    booking: string
    whatsapp: string
    courses: string
    talk: string
  }
  home: {
    heroTabsAria: string
    prevSlide: string
    nextSlide: string
    philosophyTag: string
    showcaseTag: string
    showcaseTitle: string
    showcaseLink: string
    showcaseImg1: string
    showcaseImg1Alt: string
    showcaseImg2Badge: string
    showcaseImg2Alt: string
    showcaseImg3Alt: string
    showcaseImg4: string
    showcaseImg4Alt: string
    servicesTag: string
    servicesTitle: string
    service1Title: string
    service1Body: string
    service1Cta: string
    service2Title: string
    service2Body: string
    service2Cta: string
    service3Title: string
    service3Body: string
    service3Cta: string
    processTag: string
    processTitle: string
    processStep4Title: string
    processStep4Body: string
    testimonialsTag: string
    testimonialsTitle: string
    testimonialsCta: string
    prevTestimonial: string
    nextTestimonial: string
    testimonialsAria: string
    faqTag: string
    faqTitle: string
    faqCta: string
  }
  courses: {
    heroKicker: string
    heroPrimary: string
    heroSecondary: string
    levelsTag: string
    methodTag: string
    methodTitle: string
    levelCta: string
    faqTag: string
    faqTitle: string
    finalTag: string
    finalTitle: string
  }
  about: {
    heroKicker: string
    heroPrimary: string
    heroSecondary: string
    storyTag: string
    valuesTag: string
    locationTag: string
    visitCta: string
    mapCta: string
    finalTag: string
    finalTitle: string
  }
  stories: {
    heroKicker: string
    heroPrimary: string
    heroSecondary: string
    listTag: string
    listTitle: string
    socialTag: string
    socialCta: string
    finalTag: string
    finalTitle: string
  }
  team: {
    heroKicker: string
    heroPrimary: string
    heroSecondary: string
    listTag: string
    listTitle: string
    finalTag: string
    finalTitle: string
  }
  testimonials: {
    heroKicker: string
    heroPrimary: string
    heroSecondary: string
    listTag: string
    listTitle: string
    ratingAria: string
    finalTag: string
    finalTitle: string
  }
  blog: {
    heroKicker: string
    newsTag: string
  }
  blogPost: {
    relatedTag: string
  }
  contact: {
    heroKicker: string
    heroTitleLead: string
    heroTitleEm: string
    heroTitleTail: string
    detailsTag: string
    emailTitle: string
    whatsappCta: string
    namePlaceholder: string
    emailPlaceholder: string
    phonePlaceholder: string
    messagePlaceholder: string
    fileHint: string
  }
  notFound: {
    kicker: string
  }
}

export const landingCopy: Record<Locale, LandingCopy> = {
  fr: {
    nav: {
      aria: 'Navigation principale',
      brandAria: 'Omars Hoffnung — Accueil',
      langsAria: 'Choisir la langue',
      langLabel: 'Langue :',
      blog: 'Blog',
      menuOpen: 'Ouvrir le menu',
      menuClose: 'Fermer le menu',
      menuAria: 'Menu de navigation',
    },
    footer: {
      tagline: 'Centre de langue allemande à Agadir. Cours et accompagnement pour apprendre l’allemand et préparer vos prochaines étapes.',
      programsTitle: 'Programmes',
      schoolTitle: 'L’école',
      campusTitle: 'Campus Agadir',
      linkLevels: 'Niveaux A1 à B2',
      linkExam: 'Préparation aux examens',
      linkStories: 'La vie de l’école',
      linkReviews: 'Avis des apprenants',
      linkAbout: 'Notre école',
      linkTeam: 'Notre équipe',
      linkBlog: 'Blog & conseils',
      linkContact: 'Nous contacter',
      linkSupport: 'Poser une question',
      instagramAria: 'Instagram d’Omars Hoffnung',
      whatsappAria: 'WhatsApp d’Omars Hoffnung',
      rights: 'Tous droits réservés.',
      note: 'Centre de langue allemande · Cité Salam, Agadir',
    },
    stats: {
      aria: 'Repères',
      levels: 'A1 → B2',
      levelsLabel: 'Parcours proposés',
      place: 'Agadir',
      placeLabel: 'Cité Salam, Maroc',
      framework: 'CECRL',
      frameworkLabel: 'Cadre européen de référence',
      languages: 'FR · EN · AR',
      languagesLabel: 'Langues de ce site',
    },
    cta: {
      ready: 'Prêt à commencer ?',
      booking: 'Prendre rendez-vous',
      whatsapp: 'WhatsApp',
      courses: 'Voir les cours A1–B2',
      talk: 'Parler de votre projet',
    },
    home: {
      heroTabsAria: 'Choisir une diapositive',
      prevSlide: 'Diapositive précédente',
      nextSlide: 'Diapositive suivante',
      philosophyTag: 'Notre approche',
      showcaseTag: 'La vie de l’école',
      showcaseTitle: 'L’école en images',
      showcaseLink: 'Voir la vie de l’école',
      showcaseImg1: 'Salle de cours · Agadir',
      showcaseImg1Alt: 'Des apprenants échangent dans une salle de cours lumineuse',
      showcaseImg2Badge: 'Immersion',
      showcaseImg2Alt: 'Travail personnel sur les cours d’allemand',
      showcaseImg3Alt: 'Des apprenants travaillent ensemble dans une salle de cours',
      showcaseImg4: 'Supports & ressources',
      showcaseImg4Alt: 'Manuels et ressources pour apprendre l’allemand',
      servicesTag: 'Nos programmes',
      servicesTitle: 'Ce que propose l’école',
      service1Title: 'Cours d’allemand A1 → B2',
      service1Body: 'Un point de départ clair pour apprendre l’allemand à Agadir. Contactez l’école pour connaître les prochains groupes, horaires et modalités.',
      service1Cta: 'Voir les niveaux',
      service2Title: 'Préparation aux examens',
      service2Body: 'Construisez vos bases étape après étape et préparez vos prochaines étapes personnelles ou professionnelles, jusqu’aux niveaux B1/B2.',
      service2Cta: 'Découvrir les cours',
      service3Title: 'Accompagnement & orientation',
      service3Body: 'Études, travail ou projet personnel : partagez votre objectif et votre niveau pour être orienté vers la suite adaptée.',
      service3Cta: 'Parler de votre projet',
      processTag: 'Comment ça se passe',
      processTitle: 'Votre parcours,\nétape par étape',
      processStep4Title: 'Avancer en classe',
      processStep4Body: 'Les cours se poursuivent niveau après niveau, avec des échanges réguliers pour progresser à votre rythme.',
      testimonialsTag: 'La parole aux apprenants',
      testimonialsTitle: 'Des avis authentiques, bientôt',
      testimonialsCta: 'Suivre l’école sur Instagram',
      prevTestimonial: 'Témoignage précédent',
      nextTestimonial: 'Témoignage suivant',
      testimonialsAria: 'Témoignages',
      faqTag: 'Vos questions',
      faqTitle: 'Questions fréquentes',
      faqCta: 'Poser une question',
    },
    courses: {
      heroKicker: '01 / Cours d’allemand · Agadir',
      heroPrimary: 'Nous contacter',
      heroSecondary: 'Voir la vie de l’école',
      levelsTag: 'Niveaux du cadre européen (CECRL)',
      methodTag: 'Un apprentissage accompagné',
      methodTitle: 'Comment se déroule le parcours',
      levelCta: 'Se renseigner sur ce niveau',
      faqTag: 'Réponses claires',
      faqTitle: 'Questions fréquentes',
      finalTag: 'Prochaines sessions',
      finalTitle: 'Demandez les informations à jour.',
    },
    about: {
      heroKicker: '02 / L’école · Cité Salam, Agadir',
      heroPrimary: 'Découvrir les cours',
      heroSecondary: 'Nous rendre visite',
      storyTag: 'Histoire & pédagogie',
      valuesTag: 'Ce qui guide notre approche',
      locationTag: 'Campus & accès',
      visitCta: 'Prendre rendez-vous au centre',
      mapCta: 'Ouvrir sur Google Maps',
      finalTag: 'Faire le premier pas',
      finalTitle: 'Parlons de votre projet allemand.',
    },
    stories: {
      heroKicker: '03 / La vie de l’école · Agadir',
      heroPrimary: 'Voir les cours A1–B2',
      heroSecondary: 'Nous contacter',
      listTag: 'Parcours & moments partagés',
      listTitle: 'Des cours, des échanges, des projets.',
      socialTag: 'Réseau social officiel',
      socialCta: 'Suivre l’école sur Instagram',
      finalTag: 'À votre tour d’écrire votre histoire',
      finalTitle: 'Commencez par une conversation.',
    },
    team: {
      heroKicker: '04 / L’équipe · Cité Salam, Agadir',
      heroPrimary: 'Découvrir les cours',
      heroSecondary: 'Nous contacter',
      listTag: 'Un contact humain',
      listTitle: 'Les personnes qui vous accompagnent.',
      finalTag: 'Échangez avec l’équipe',
      finalTitle: 'Posez vos questions, à votre rythme.',
    },
    testimonials: {
      heroKicker: '05 / Avis des apprenants · Agadir',
      heroPrimary: 'Explorer les cours',
      heroSecondary: 'Poser une question',
      listTag: 'Témoignages authentiques',
      listTitle: 'Les retours des apprenants, avec leur accord.',
      ratingAria: 'Note : {rating} sur 5',
      finalTag: 'Commencez votre parcours aujourd’hui',
      finalTitle: 'Tout commence par une conversation.',
    },
    blog: {
      heroKicker: '06 / Publications & guides pratiques',
      newsTag: 'Lettre d’information',
    },
    blogPost: {
      relatedTag: 'À lire aussi',
    },
    contact: {
      heroKicker: '07 / Contact & inscriptions · Agadir',
      heroTitleLead: 'Parlons de votre projet : écrivez à ',
      heroTitleEm: 'l’école',
      heroTitleTail: '.',
      detailsTag: 'Coordonnées & accès',
      emailTitle: 'Adresse e-mail',
      whatsappCta: 'Discuter sur WhatsApp',
      namePlaceholder: 'Votre nom complet',
      emailPlaceholder: 'nom@exemple.com',
      phonePlaceholder: '+212 6…',
      messagePlaceholder: 'Partagez votre niveau actuel, votre objectif et vos disponibilités…',
      fileHint: 'Cliquez pour choisir un fichier PDF ou une image',
    },
    notFound: {
      kicker: 'Erreur 404 · Page introuvable',
    },
  },
  en: {
    nav: {
      aria: 'Main navigation',
      brandAria: 'Omars Hoffnung — Home',
      langsAria: 'Choose language',
      langLabel: 'Language:',
      blog: 'Blog',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      menuAria: 'Navigation menu',
    },
    footer: {
      tagline: 'A German language center in Agadir. Classes and guidance to learn German and prepare your next steps.',
      programsTitle: 'Programs',
      schoolTitle: 'The school',
      campusTitle: 'Agadir campus',
      linkLevels: 'A1 to B2 levels',
      linkExam: 'Exam preparation',
      linkStories: 'Life at the school',
      linkReviews: 'Learner reviews',
      linkAbout: 'Our school',
      linkTeam: 'Our team',
      linkBlog: 'Blog & tips',
      linkContact: 'Get in touch',
      linkSupport: 'Ask a question',
      instagramAria: 'Omars Hoffnung on Instagram',
      whatsappAria: 'Omars Hoffnung on WhatsApp',
      rights: 'All rights reserved.',
      note: 'German language center · Cité Salam, Agadir',
    },
    stats: {
      aria: 'Key facts',
      levels: 'A1 → B2',
      levelsLabel: 'Learning pathways',
      place: 'Agadir',
      placeLabel: 'Cité Salam, Morocco',
      framework: 'CEFR',
      frameworkLabel: 'Common European Framework',
      languages: 'FR · EN · AR',
      languagesLabel: 'Languages of this site',
    },
    cta: {
      ready: 'Ready to start?',
      booking: 'Book a visit',
      whatsapp: 'WhatsApp',
      courses: 'See A1–B2 courses',
      talk: 'Talk about your plans',
    },
    home: {
      heroTabsAria: 'Choose a slide',
      prevSlide: 'Previous slide',
      nextSlide: 'Next slide',
      philosophyTag: 'Our approach',
      showcaseTag: 'Life at the school',
      showcaseTitle: 'The school in pictures',
      showcaseLink: 'See life at the school',
      showcaseImg1: 'Classroom · Agadir',
      showcaseImg1Alt: 'Learners talking together in a bright classroom',
      showcaseImg2Badge: 'Immersion',
      showcaseImg2Alt: 'Studying German in a focused session',
      showcaseImg3Alt: 'Learners working together in a classroom',
      showcaseImg4: 'Materials & resources',
      showcaseImg4Alt: 'Textbooks and resources for learning German',
      servicesTag: 'Our programs',
      servicesTitle: 'What the school offers',
      service1Title: 'German courses A1 → B2',
      service1Body: 'A clear starting point for learning German in Agadir. Contact the school for upcoming groups, schedules, and enrollment details.',
      service1Cta: 'See the levels',
      service2Title: 'Exam preparation',
      service2Body: 'Build your foundations step by step and prepare for your next personal or professional goals, up to B1/B2 levels.',
      service2Cta: 'Explore the courses',
      service3Title: 'Guidance & orientation',
      service3Body: 'Study, work, or a personal project: share your goal and your level to find out what fits.',
      service3Cta: 'Talk about your plans',
      processTag: 'How it works',
      processTitle: 'Your journey,\nstep by step',
      processStep4Title: 'Keep moving in class',
      processStep4Body: 'Classes continue level after level, with regular conversation practice so you progress at your own pace.',
      testimonialsTag: 'Learner voices',
      testimonialsTitle: 'Authentic reviews, coming soon',
      testimonialsCta: 'Follow the school on Instagram',
      prevTestimonial: 'Previous testimonial',
      nextTestimonial: 'Next testimonial',
      testimonialsAria: 'Learner testimonials',
      faqTag: 'Your questions',
      faqTitle: 'Frequently asked questions',
      faqCta: 'Ask a question',
    },
    courses: {
      heroKicker: '01 / German courses · Agadir',
      heroPrimary: 'Get in touch',
      heroSecondary: 'See life at the school',
      levelsTag: 'CEFR levels',
      methodTag: 'Learning with guidance',
      methodTitle: 'How the pathway works',
      levelCta: 'Ask about this level',
      faqTag: 'Clear answers',
      faqTitle: 'Frequently asked questions',
      finalTag: 'Upcoming sessions',
      finalTitle: 'Ask for the latest information.',
    },
    about: {
      heroKicker: '02 / The school · Cité Salam, Agadir',
      heroPrimary: 'Explore the courses',
      heroSecondary: 'Visit the center',
      storyTag: 'Story & teaching',
      valuesTag: 'What guides our approach',
      locationTag: 'Campus & access',
      visitCta: 'Book a visit to the center',
      mapCta: 'Open in Google Maps',
      finalTag: 'Take the first step',
      finalTitle: 'Let’s talk about your German goals.',
    },
    stories: {
      heroKicker: '03 / Life at the school · Agadir',
      heroPrimary: 'See A1–B2 courses',
      heroSecondary: 'Get in touch',
      listTag: 'Journeys & shared moments',
      listTitle: 'Classes, conversations, and plans.',
      socialTag: 'Official social media',
      socialCta: 'Follow the school on Instagram',
      finalTag: 'Now it’s your turn to write your story',
      finalTitle: 'It starts with a conversation.',
    },
    team: {
      heroKicker: '04 / The team · Cité Salam, Agadir',
      heroPrimary: 'Explore the courses',
      heroSecondary: 'Get in touch',
      listTag: 'A real person to talk to',
      listTitle: 'The people who guide you.',
      finalTag: 'Talk with the team',
      finalTitle: 'Ask your questions, at your own pace.',
    },
    testimonials: {
      heroKicker: '05 / Learner reviews · Agadir',
      heroPrimary: 'Explore the courses',
      heroSecondary: 'Ask a question',
      listTag: 'Authentic testimonials',
      listTitle: 'Learner words, shared with their permission.',
      ratingAria: 'Rated {rating} out of 5',
      finalTag: 'Start your journey today',
      finalTitle: 'It all starts with a conversation.',
    },
    blog: {
      heroKicker: '06 / Articles & practical guides',
      newsTag: 'Newsletter',
    },
    blogPost: {
      relatedTag: 'You may also like',
    },
    contact: {
      heroKicker: '07 / Contact & enrollment · Agadir',
      heroTitleLead: 'Let’s talk about your plans — message ',
      heroTitleEm: 'the school',
      heroTitleTail: '.',
      detailsTag: 'Contact details & access',
      emailTitle: 'Email address',
      whatsappCta: 'Chat on WhatsApp',
      namePlaceholder: 'Your full name',
      emailPlaceholder: 'name@example.com',
      phonePlaceholder: '+212 6…',
      messagePlaceholder: 'Share your current level, your goal, and your availability…',
      fileHint: 'Click to choose a PDF or an image',
    },
    notFound: {
      kicker: 'Error 404 · Page not found',
    },
  },
  ar: {
    nav: {
      aria: 'التنقل الرئيسي',
      brandAria: 'أومارز هوفنونوغ — الرئيسية',
      langsAria: 'اختر اللغة',
      langLabel: 'اللغة:',
      blog: 'المدونة',
      menuOpen: 'افتح القائمة',
      menuClose: 'أغلق القائمة',
      menuAria: 'قائمة التنقل',
    },
    footer: {
      tagline: 'مركز لتعليم اللغة الألمانية في أكادير. دروس ومرافقة لتعلم الألمانية والاستعداد لخطواتك القادمة.',
      programsTitle: 'البرامج',
      schoolTitle: 'المدرسة',
      campusTitle: 'مركز أكادير',
      linkLevels: 'المستويات من A1 إلى B2',
      linkExam: 'الاستعداد للامتحانات',
      linkStories: 'حياة المدرسة',
      linkReviews: 'آراء المتعلمين',
      linkAbout: 'مدرستنا',
      linkTeam: 'فريقنا',
      linkBlog: 'المدونة والنصائح',
      linkContact: 'تواصل معنا',
      linkSupport: 'اطرح سؤالاً',
      instagramAria: 'إنستغرام أومارز هوفنونوغ',
      whatsappAria: 'واتساب أومارز هوفنونوغ',
      rights: 'جميع الحقوق محفوظة.',
      note: 'مركز تعليم اللغة الألمانية · حي السلام، أكادير',
    },
    stats: {
      aria: 'معلومات أساسية',
      levels: 'A1 → B2',
      levelsLabel: 'المسارات التعليمية',
      place: 'أكادير',
      placeLabel: 'حي السلام، المغرب',
      framework: 'CECRL',
      frameworkLabel: 'الإطار الأوروبي المرجعي',
      languages: 'FR · EN · AR',
      languagesLabel: 'لغات هذا الموقع',
    },
    cta: {
      ready: 'هل أنت مستعد للبدء؟',
      booking: 'حدد موعداً للزيارة',
      whatsapp: 'واتساب',
      courses: 'اطلع على دورات A1–B2',
      talk: 'تحدث عن مشروعك',
    },
    home: {
      heroTabsAria: 'اختر شريحة',
      prevSlide: 'الشريحة السابقة',
      nextSlide: 'الشريحة التالية',
      philosophyTag: 'منهجنا',
      showcaseTag: 'حياة المدرسة',
      showcaseTitle: 'المدرسة في الصور',
      showcaseLink: 'اكتشف حياة المدرسة',
      showcaseImg1: 'قاعة دراسية · أكادير',
      showcaseImg1Alt: 'متعلمون يتحدثون معاً في قاعة دراسية مضيئة',
      showcaseImg2Badge: 'انغماس',
      showcaseImg2Alt: 'دراسة الألمانية في جلسة مركّزة',
      showcaseImg3Alt: 'متعلمون يعملون معاً في قاعة دراسية',
      showcaseImg4: 'الوسائل والمصادر',
      showcaseImg4Alt: 'كتب وموارد لتعلم اللغة الألمانية',
      servicesTag: 'برامجنا',
      servicesTitle: 'ما تقدمه المدرسة',
      service1Title: 'دورات الألمانية من A1 إلى B2',
      service1Body: 'نقطة انطلاق واضحة لتعلم الألمانية في أكادير. تواصل مع المدرسة لمعرفة المجموعات والمواعيد وشروط التسجيل المتاحة.',
      service1Cta: 'تعرف على المستويات',
      service2Title: 'الاستعداد للامتحانات',
      service2Body: 'ابنِ أساسك خطوة بعد خطوة واستعد لأهدافك الشخصية أو المهنية القادمة، حتى مستويي B1/B2.',
      service2Cta: 'اكتشف الدورات',
      service3Title: 'المرافقة والتوجيه',
      service3Body: 'دراسة أو عمل أو مشروع شخصي: شارك هدفك ومستواك لمعرفة المسار الأنسب لك.',
      service3Cta: 'تحدث عن مشروعك',
      processTag: 'كيف تسير الأمور',
      processTitle: 'رحلتك،\nخطوة بعد خطوة',
      processStep4Title: 'التقدم في القسم',
      processStep4Body: 'تتواصل الدروس مستوى بعد مستوى، مع حوارات منتظمة لتتقدم بإيقاعك الخاص.',
      testimonialsTag: 'نسمع من المتعلمين',
      testimonialsTitle: 'آراء حقيقية قريباً',
      testimonialsCta: 'تابع المدرسة على إنستغرام',
      prevTestimonial: 'الشهادة السابقة',
      nextTestimonial: 'الشهادة التالية',
      testimonialsAria: 'شهادات المتعلمين',
      faqTag: 'أسئلتك',
      faqTitle: 'أسئلة شائعة',
      faqCta: 'اطرح سؤالاً',
    },
    courses: {
      heroKicker: '01 / دورات اللغة الألمانية · أكادير',
      heroPrimary: 'تواصل معنا',
      heroSecondary: 'اكتشف حياة المدرسة',
      levelsTag: 'مستويات الإطار الأوروبي (CECRL)',
      methodTag: 'تعلم مع المرافقة',
      methodTitle: 'كيف يسير المسار',
      levelCta: 'استفسر عن هذا المستوى',
      faqTag: 'إجابات واضحة',
      faqTitle: 'أسئلة شائعة',
      finalTag: 'الدورات القادمة',
      finalTitle: 'اطلب المعلومات المحدّثة.',
    },
    about: {
      heroKicker: '02 / المدرسة · حي السلام، أكادير',
      heroPrimary: 'اكتشف الدورات',
      heroSecondary: 'قم بزيارتنا',
      storyTag: 'القصة والمنهج',
      valuesTag: 'ما يوجه طريقتنا',
      locationTag: 'المركز والوصول',
      visitCta: 'حدد موعداً في المركز',
      mapCta: 'افتح في خرائط جوجل',
      finalTag: 'اتخذ الخطوة الأولى',
      finalTitle: 'لنتحدث عن مشروعك مع الألمانية.',
    },
    stories: {
      heroKicker: '03 / حياة المدرسة · أكادير',
      heroPrimary: 'شاهد دورات A1–B2',
      heroSecondary: 'تواصل معنا',
      listTag: 'مسارات ولحظات مشتركة',
      listTitle: 'دروس وحوارات وخطط للمستقبل.',
      socialTag: 'القناة الرسمية',
      socialCta: 'تابع المدرسة على إنستغرام',
      finalTag: 'حان دورك لكتابة قصتك',
      finalTitle: 'ابدأ بحوار.',
    },
    team: {
      heroKicker: '04 / الفريق · حي السلام، أكادير',
      heroPrimary: 'اكتشف الدورات',
      heroSecondary: 'تواصل معنا',
      listTag: 'تواصل إنساني',
      listTitle: 'الأشخاص الذين يرافقونك.',
      finalTag: 'تحدث مع الفريق',
      finalTitle: 'اطرح أسئلتك، على راحتك.',
    },
    testimonials: {
      heroKicker: '05 / آراء المتعلمين · أكادير',
      heroPrimary: 'استكشف الدورات',
      heroSecondary: 'اطرح سؤالاً',
      listTag: 'شهادات حقيقية',
      listTitle: 'كلمات المتعلمين، بموافقتهم.',
      ratingAria: 'التقييم: {rating} من 5',
      finalTag: 'ابدأ رحلتك اليوم',
      finalTitle: 'كل شيء يبدأ بحوار.',
    },
    blog: {
      heroKicker: '06 / مقالات وأدلة عملية',
      newsTag: 'النشرة البريدية',
    },
    blogPost: {
      relatedTag: 'اقرأ أيضاً',
    },
    contact: {
      heroKicker: '07 / التواصل والتسجيل · أكادير',
      heroTitleLead: 'لنتحدث عن مشروعك — راسل ',
      heroTitleEm: 'المدرسة',
      heroTitleTail: '.',
      detailsTag: 'بيانات التواصل والوصول',
      emailTitle: 'البريد الإلكتروني',
      whatsappCta: 'تحدث على واتساب',
      namePlaceholder: 'اسمك الكامل',
      emailPlaceholder: 'name@example.com',
      phonePlaceholder: '+212 6…',
      messagePlaceholder: 'شارك مستواك الحالي وهدفك وأوقات توفرك…',
      fileHint: 'انقر لاختيار ملف PDF أو صورة',
    },
    notFound: {
      kicker: 'خطأ 404 · الصفحة غير موجودة',
    },
  },
}

export function getLandingCopy(language: string): LandingCopy {
  return landingCopy[(language.split('-')[0] as Locale)] ?? landingCopy.fr
}

/** wa.me link built from the stored telephone href — keeps one source of truth for the number. */
export function whatsappHref(phoneHref: string): string {
  const digits = phoneHref.replace(/[^\d]/g, '')
  return digits ? `https://wa.me/${digits}` : 'https://wa.me/'
}
