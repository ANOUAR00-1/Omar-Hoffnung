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
    campusTitle: string
    linkLevels: string
    linkStories: string
    linkAbout: string
    linkTeam: string
    linkBlog: string
    linkContact: string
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
  metrics: {
    aria: string
    items: { value: string; suffix: string; label: string }[]
  }
  cta: {
    ready: string
    booking: string
    whatsapp: string
    courses: string
    talk: string
  }
  home: {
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
    processListTitle: string
    processStepLabel: string
    processStep4Title: string
    processStep4Body: string
    whyTitleLead: string
    whyTitleAccent: string
    whySubtitle: string
    whyBody: string
    whyPanelLabel: string
    whyPanelFoot: string
    whyPanelItems: { label: string; value: string }[]
    whyItems: { title: string; body: string }[]
    aboutSectionTitleLead: string
    aboutSectionTitleAccent: string
    aboutSectionSubtitle: string
    missionTitle: string
    missionBody: string
    differenceTitleLead: string
    differenceTitleAccent: string
    differenceTitleTail: string
    differenceBody: string
    differenceItems: { title: string; body: string }[]
    testimonialsTag: string
    testimonialsTitle: string
    testimonialsCta: string
    prevTestimonial: string
    nextTestimonial: string
    testimonialsAria: string
    testimonialsPreview: string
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
    videoKicker: string
    videoTitle: string
    videoSubtitle: string
    videoClose: string
  }
  blog: {
    heroKicker: string
    heroPrimary: string
    heroSecondary: string
  }
  blogPost: {
    relatedTag: string
  }
  contact: {
    whatsappCta: string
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
      campusTitle: 'Campus Agadir',
      linkLevels: 'Niveaux A1 à B2',
      linkStories: 'La vie de l’école',
      linkAbout: 'Notre école',
      linkTeam: 'Notre équipe',
      linkBlog: 'Blog & conseils',
      linkContact: 'Nous contacter',
      instagramAria: 'Instagram d’Omars Hoffnung',
      whatsappAria: 'WhatsApp d’Omars Hoffnung',
      rights: 'Tous droits réservés.',
      note: 'Centre de langue allemande · Cité Salam, Agadir',
    },
    stats: {
      aria: 'Repères',
      levels: 'A1 → B2',
      levelsLabel: 'Allemand intensif & du soir',
      place: 'Agadir',
      placeLabel: '20 Rue Iligh, Cité Essalam',
      framework: 'Goethe · ÖSD',
      frameworkLabel: 'Préparation certifiée CECRL',
      languages: '5.0 ★ Google',
      languagesLabel: '57 avis vérifiés sur Google',
    },
    metrics: {
      aria: 'Chiffres clés',
      items: [
        { value: '5.0', suffix: '★', label: 'Note Google · 57+ avis vérifiés' },
        { value: '57', suffix: '+', label: 'Avis 5 étoiles · 100% recommandés' },
        { value: '4', suffix: '+', label: 'Niveaux certifiants · A1 à B2' },
        { value: '100', suffix: '%', label: 'Réussite B1 & dossiers Allemagne' },
      ],
    },
    cta: {
      ready: 'Prêt à commencer ?',
      booking: 'Prendre rendez-vous',
      whatsapp: 'WhatsApp',
      courses: 'Voir les cours A1–B2',
      talk: 'Parler de votre projet',
    },
    home: {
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
      processListTitle: 'Quatre étapes simples.\nUn accompagnement qui reste humain.',
      processStepLabel: 'Étape',
      processStep4Title: 'Avancer en classe',
      processStep4Body: 'Les cours se poursuivent niveau après niveau, avec des échanges réguliers pour progresser à votre rythme.',
      whyTitleLead: 'Pourquoi choisir',
      whyTitleAccent: 'Omars Hoffnung\u00A0?',
      whySubtitle: 'Une approche concrète, un accompagnement humain.',
      whyBody: 'Nous associons un enseignement structuré à un suivi personnel pour vous aider à progresser en allemand, étape après étape.',
      whyPanelLabel: 'L’essentiel',
      whyPanelFoot: 'École de langue allemande · Agadir',
      whyPanelItems: [
        { label: 'Niveaux', value: 'A1 → B2' },
        { label: 'Accompagnement', value: 'Suivi personnel' },
        { label: 'Examens', value: 'Préparation accompagnée' },
        { label: 'Centre', value: 'Cité Salam, Agadir' },
        { label: 'Rythme', value: 'À votre rythme' },
        { label: 'Contact', value: 'Téléphone · WhatsApp' },
      ],
      whyItems: [
        { title: 'De A1 à B2, pas à pas.', body: 'Un parcours structuré pour construire des bases solides, niveau après niveau.' },
        { title: 'Un accompagnement personnel.', body: 'Une équipe qui écoute votre objectif et vous oriente vers la suite adaptée.' },
        { title: 'Se préparer à la vie en Allemagne.', body: 'Un allemand utile pour vos études, votre travail ou vos projets en Allemagne.' },
        { title: 'Du soutien à chaque étape.', body: 'Des premiers mots aux prochaines sessions, l’école reste joignable pour vos questions.' },
        { title: 'Un allemand pratique.', body: 'Des échanges et des mises en situation pour utiliser la langue au quotidien.' },
        { title: 'Un projet qui vous appartient.', body: 'L’allemand comme levier pour vos études, votre travail ou vos prochaines étapes.' },
      ],
      aboutSectionTitleLead: 'À propos d’',
      aboutSectionTitleAccent: 'Omars Hoffnung',
      aboutSectionSubtitle: 'Un centre de langue allemande à Agadir, tourné vers vos projets.',
      missionTitle: 'Notre mission',
      missionBody: 'Omars Hoffnung est un centre de langue allemande à Agadir. Notre mission est simple : rendre l’allemand accessible, structuré et utile, avec un accompagnement humain à chaque étape.',
      differenceTitleLead: 'La différence',
      differenceTitleAccent: 'Omars Hoffnung',
      differenceTitleTail: '',
      differenceBody: 'Omars Hoffnung n’est pas seulement une école de langue. L’approche commence par l’écoute : comprendre votre niveau et votre objectif, puis construire un parcours clair, concret et à votre rythme.',
      differenceItems: [
        { title: 'Un centre à Agadir', body: 'Le centre se trouve à Cité Salam, un lieu réel pour poser vos questions et apprendre ensemble.' },
        { title: 'Un accompagnement personnel', body: 'Une équipe qui écoute votre objectif et vous oriente vers la suite adaptée.' },
        { title: 'Une progression structurée', body: 'De A1 à B2, un parcours qui avance niveau après niveau.' },
        { title: 'Des cours concrets', body: 'Des échanges et des mises en situation pour utiliser l’allemand au quotidien.' },
      ],
      testimonialsTag: 'La parole aux apprenants',
      testimonialsTitle: 'Des avis authentiques, bientôt',
      testimonialsCta: 'Suivre l’école sur Instagram',
      prevTestimonial: 'Témoignage précédent',
      nextTestimonial: 'Témoignage suivant',
      testimonialsAria: 'Témoignages',
      testimonialsPreview: 'Aperçu local · exemples non publiés',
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
      valuesTag: 'Nos valeurs',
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
      videoKicker: 'Témoignages vidéo',
      videoTitle: 'Découvrez les parcours de nos apprenants',
      videoSubtitle: 'Des récits authentiques d’étudiants qui ont réussi leur projet en Allemagne.',
      videoClose: 'Fermer la vidéo',
    },
    blog: {
      heroKicker: '06 / Publications & guides pratiques',
      heroPrimary: 'Découvrir les cours',
      heroSecondary: 'Nous contacter',
    },
    blogPost: {
      relatedTag: 'À lire aussi',
    },
    contact: {
      whatsappCta: 'Discuter sur WhatsApp',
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
      campusTitle: 'Agadir campus',
      linkLevels: 'A1 to B2 levels',
      linkStories: 'Life at the school',
      linkAbout: 'Our school',
      linkTeam: 'Our team',
      linkBlog: 'Blog & tips',
      linkContact: 'Get in touch',
      instagramAria: 'Omars Hoffnung on Instagram',
      whatsappAria: 'Omars Hoffnung on WhatsApp',
      rights: 'All rights reserved.',
      note: 'German language center · Cité Salam, Agadir',
    },
    stats: {
      aria: 'Key facts',
      levels: 'A1 → B2',
      levelsLabel: 'Intensive & evening German',
      place: 'Agadir',
      placeLabel: '20 Rue Iligh, Cité Essalam',
      framework: 'Goethe · ÖSD',
      frameworkLabel: 'Official CEFR exam prep',
      languages: '5.0 ★ Google',
      languagesLabel: '57 verified reviews on Google',
    },
    metrics: {
      aria: 'Key numbers',
      items: [
        { value: '5.0', suffix: '★', label: 'Google rating · 57+ verified reviews' },
        { value: '57', suffix: '+', label: '5-star reviews · 100% recommended' },
        { value: '4', suffix: '+', label: 'Certified levels · A1 to B2' },
        { value: '100', suffix: '%', label: 'B1 pass rate & Germany visa support' },
      ],
    },
    cta: {
      ready: 'Ready to start?',
      booking: 'Book a visit',
      whatsapp: 'WhatsApp',
      courses: 'See A1–B2 courses',
      talk: 'Talk about your plans',
    },
    home: {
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
      processListTitle: 'Four simple steps.\nGuidance that stays human.',
      processStepLabel: 'Step',
      processStep4Title: 'Keep moving in class',
      processStep4Body: 'Classes continue level after level, with regular conversation practice so you progress at your own pace.',
      whyTitleLead: 'Why choose',
      whyTitleAccent: 'Omars Hoffnung?',
      whySubtitle: 'Practical teaching, human guidance.',
      whyBody: 'We combine structured teaching with personal support to help you move forward in German, step by step.',
      whyPanelLabel: 'At a glance',
      whyPanelFoot: 'German language school · Agadir',
      whyPanelItems: [
        { label: 'Levels', value: 'A1 → B2' },
        { label: 'Guidance', value: 'Personal support' },
        { label: 'Exams', value: 'Guided preparation' },
        { label: 'Center', value: 'Cité Salam, Agadir' },
        { label: 'Pace', value: 'At your own pace' },
        { label: 'Contact', value: 'Phone · WhatsApp' },
      ],
      whyItems: [
        { title: 'From A1 to B2, step by step.', body: 'A structured path that builds solid foundations, level after level.' },
        { title: 'Personal guidance.', body: 'A team that listens to your goal and points you to the right next step.' },
        { title: 'Prepare for life in Germany.', body: 'Practical German for your studies, work, or plans in Germany.' },
        { title: 'Support at every stage.', body: 'From your first words to your next sessions, the school stays reachable for your questions.' },
        { title: 'Practical German.', body: 'Conversation and real-life practice so you can use the language every day.' },
        { title: 'A project that belongs to you.', body: 'German as a lever for your studies, work, or next steps.' },
      ],
      aboutSectionTitleLead: 'About',
      aboutSectionTitleAccent: 'Omars Hoffnung',
      aboutSectionSubtitle: 'A German-language center in Agadir, built around your goals.',
      missionTitle: 'Our Mission',
      missionBody: 'Omars Hoffnung is a German-language center in Agadir. Our mission is simple: make German accessible, structured, and useful, with human guidance at every step.',
      differenceTitleLead: 'The',
      differenceTitleAccent: 'Omars Hoffnung',
      differenceTitleTail: ' Difference',
      differenceBody: 'Omars Hoffnung is more than a language school. The approach starts with listening: understanding your level and goal, then building a clear, practical path at your pace.',
      differenceItems: [
        { title: 'Based in Agadir', body: 'The center is in Cité Salam — a real place to ask questions and learn together.' },
        { title: 'Personal guidance', body: 'A team that listens to your goal and points you to the right next step.' },
        { title: 'Structured progression', body: 'From A1 to B2, a path that moves level by level.' },
        { title: 'Practical classes', body: 'Conversation and real-life practice to use German every day.' },
      ],
      testimonialsTag: 'Learner voices',
      testimonialsTitle: 'Authentic reviews, coming soon',
      testimonialsCta: 'Follow the school on Instagram',
      prevTestimonial: 'Previous testimonial',
      nextTestimonial: 'Next testimonial',
      testimonialsAria: 'Learner testimonials',
      testimonialsPreview: 'Local preview · unpublished examples',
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
      valuesTag: 'Our values',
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
      videoKicker: 'Video testimonials',
      videoTitle: 'Discover our students’ stories',
      videoSubtitle: 'Authentic journeys of students achieving their goals in Germany.',
      videoClose: 'Close video',
    },
    blog: {
      heroKicker: '06 / Articles & practical guides',
      heroPrimary: 'Explore the courses',
      heroSecondary: 'Get in touch',
    },
    blogPost: {
      relatedTag: 'You may also like',
    },
    contact: {
      whatsappCta: 'Chat on WhatsApp',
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
      campusTitle: 'مركز أكادير',
      linkLevels: 'المستويات من A1 إلى B2',
      linkStories: 'حياة المدرسة',
      linkAbout: 'مدرستنا',
      linkTeam: 'فريقنا',
      linkBlog: 'المدونة والنصائح',
      linkContact: 'تواصل معنا',
      instagramAria: 'إنستغرام أومارز هوفنونوغ',
      whatsappAria: 'واتساب أومارز هوفنونوغ',
      rights: 'جميع الحقوق محفوظة.',
      note: 'مركز تعليم اللغة الألمانية · حي السلام، أكادير',
    },
    stats: {
      aria: 'معلومات أساسية',
      levels: 'A1 → B2',
      levelsLabel: 'ألمانية مكثفة ومسائية',
      place: 'أكادير',
      placeLabel: '20 زنقة إيليغ، حي السلام',
      framework: 'Goethe · ÖSD',
      frameworkLabel: 'تحضير معتمد لامتحانات CECRL',
      languages: '5.0 ★ جوجل',
      languagesLabel: '57 مراجعة حقيقية على جوجل',
    },
    metrics: {
      aria: 'أرقام أساسية',
      items: [
        { value: '5.0', suffix: '★', label: 'تقييم جوجل · أكثر من 57 رأياً موثقاً' },
        { value: '57', suffix: '+', label: 'مراجعة 5 نجوم · نيل رضا 100%' },
        { value: '4', suffix: '+', label: 'مستويات معتمدة · A1 حتى B2' },
        { value: '100', suffix: '%', label: 'نجاح B1 ومرافقة التأشيرة لألمانيا' },
      ],
    },
    cta: {
      ready: 'هل أنت مستعد للبدء؟',
      booking: 'حدد موعداً للزيارة',
      whatsapp: 'واتساب',
      courses: 'اطلع على دورات A1–B2',
      talk: 'تحدث عن مشروعك',
    },
    home: {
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
      processListTitle: 'أربع خطوات بسيطة.\nمرافقة تبقى إنسانية.',
      processStepLabel: 'الخطوة',
      processStep4Title: 'التقدم في القسم',
      processStep4Body: 'تتواصل الدروس مستوى بعد مستوى، مع حوارات منتظمة لتتقدم بإيقاعك الخاص.',
      whyTitleLead: 'لماذا تختار',
      whyTitleAccent: 'أومارز هوفنونوغ؟',
      whySubtitle: 'تعليم عملي ومرافقة إنسانية.',
      whyBody: 'نجمع بين تعليم منظم ومرافقة شخصية لمساعدتك على التقدم في الألمانية، خطوة بخطوة.',
      whyPanelLabel: 'باختصار',
      whyPanelFoot: 'مدرسة اللغة الألمانية · أكادير',
      whyPanelItems: [
        { label: 'المستويات', value: 'A1 → B2' },
        { label: 'المرافقة', value: 'متابعة شخصية' },
        { label: 'الامتحانات', value: 'تحضير مرافق' },
        { label: 'المركز', value: 'حي السلام، أكادير' },
        { label: 'الإيقاع', value: 'على راحتك' },
        { label: 'التواصل', value: 'الهاتف · واتساب' },
      ],
      whyItems: [
        { title: 'من A1 إلى B2، خطوة بخطوة.', body: 'مسار منظم لبناء أساس متين، مستوى بعد مستوى.' },
        { title: 'مواكبة شخصية.', body: 'فريق يستمع إلى هدفك ويوجهك نحو الخطوة المناسبة.' },
        { title: 'الاستعداد للحياة في ألمانيا.', body: 'ألمانية عملية لدراستك أو عملك أو مشاريعك في ألمانيا.' },
        { title: 'دعم في مختلف المراحل.', body: 'من الكلمات الأولى إلى الجلسات القادمة، تبقى المدرسة متاحة لأسئلتك.' },
        { title: 'الألمانية عملية.', body: 'حوارات ومواقف عملية لاستخدام اللغة في حياتك اليومية.' },
        { title: 'فرصة لبناء مستقبلك.', body: 'الألمانية كرافعة لدراستك أو عملك أو خطواتك القادمة.' },
      ],
      aboutSectionTitleLead: 'عن',
      aboutSectionTitleAccent: 'أومارز هوفنونوغ',
      aboutSectionSubtitle: 'مركز لتعليم اللغة الألمانية في أكادير، موجّه نحو مشاريعك.',
      missionTitle: 'مهمتنا',
      missionBody: 'أومارز هوفنونوغ مركز لتعليم اللغة الألمانية في أكادير. مهمتنا بسيطة: جعل الألمانية في متناول الجميع، منظمة ومفيدة، مع مرافقة إنسانية في كل خطوة.',
      differenceTitleLead: 'ما يميز',
      differenceTitleAccent: 'أومارز هوفنونوغ',
      differenceTitleTail: '',
      differenceBody: 'أومارز هوفنونوغ ليس مجرد مدرسة لغات. تبدأ الطريقة بالاستماع: فهم مستواك وهدفك، ثم بناء مسار واضح وعملي وبإيقاعك.',
      differenceItems: [
        { title: 'مركز في أكادير', body: 'يقع المركز في حي السلام، مكان حقيقي لطرح أسئلتك والتعلم معاً.' },
        { title: 'مرافقة شخصية', body: 'فريق يستمع إلى هدفك ويوجهك نحو الخطوة المناسبة.' },
        { title: 'تقدم منظم', body: 'من A1 إلى B2، مسار يتقدم مستوى بعد مستوى.' },
        { title: 'دروس عملية', body: 'حوارات ومواقف عملية لاستخدام الألمانية في حياتك اليومية.' },
      ],
      testimonialsTag: 'نسمع من المتعلمين',
      testimonialsTitle: 'آراء حقيقية قريباً',
      testimonialsCta: 'تابع المدرسة على إنستغرام',
      prevTestimonial: 'الشهادة السابقة',
      nextTestimonial: 'الشهادة التالية',
      testimonialsAria: 'شهادات المتعلمين',
      testimonialsPreview: 'معاينة محلية · أمثلة غير منشورة',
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
      valuesTag: 'قيمنا',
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
      videoKicker: 'شهادات بالفيديو',
      videoTitle: 'اكتشف قصص وتجارب طلابنا',
      videoSubtitle: 'تجارب واقعية لطلابنا في مسارهم نحو ألمانيا.',
      videoClose: 'إغلاق الفيديو',
    },
    blog: {
      heroKicker: '06 / مقالات وأدلة عملية',
      heroPrimary: 'اكتشف الدورات',
      heroSecondary: 'تواصل معنا',
    },
    blogPost: {
      relatedTag: 'اقرأ أيضاً',
    },
    contact: {
      whatsappCta: 'تحدث على واتساب',
    },
    notFound: {
      kicker: 'خطأ 404 · الصفحة غير موجودة',
    },
  },
}

/** wa.me link built from the stored telephone href — keeps one source of truth for the number. */
export function whatsappHref(phoneHref: string): string {
  const digits = phoneHref.replace(/[^\d]/g, '')
  return digits ? `https://wa.me/${digits}` : 'https://wa.me/'
}
