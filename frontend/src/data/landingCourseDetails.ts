import { type Locale } from './content'

export interface LevelCardData {
  icon: 'certification' | 'duration' | 'schedule' | 'pricing'
  label: string
  value: string
  subtext: string
}

export interface LevelInfo {
  code: 'A1' | 'A2' | 'B1' | 'B2'
  badge: string
  title: string
  outcome: string
  cards: {
    certification: LevelCardData
    duration: LevelCardData
    schedule: LevelCardData
    pricing: LevelCardData
  }
}

export interface CourseInfoCopy {
  kicker: string
  titleLead: string
  titleAccent: string
  subtitle: string
  /** Shown next to the price amount; every level shares the same billing period. */
  pricePeriod: string
  levels: Record<'A1' | 'A2' | 'B1' | 'B2', LevelInfo>
  features: string[]
  featuresLabel: string
  cta: string
}

export interface ScheduleCohort {
  id: string
  time: string
  periodTag: string
  title: string
  audience: string
  description: string
  rhythm: string
  duration: string
  capacity: string
  status: string
  days: string[]
  cta: string
}

export interface GroupSchedulesCopy {
  kicker: string
  titleLead: string
  titleAccent: string
  subtitle: string
  labels: {
    rhythm: string
    duration: string
    capacity: string
    daysAria: string
  }
  cohorts: ScheduleCohort[]
  note: string
}

export const courseInfoData: Record<Locale, CourseInfoCopy> = {
  fr: {
    kicker: '03 / Niveaux, durées & tarifs · Agadir',
    titleLead: 'Informations sur nos',
    titleAccent: 'cours d’allemand',
    subtitle: 'Un cadre d’apprentissage transparent et rigoureux, avec certification officielle et progression par paliers.',
    pricePeriod: '/ mois',
    levels: {
      A1: {
        code: 'A1',
        badge: 'Niveau Débutant',
        title: 'Allemand de base · A1',
        outcome: 'Indispensable pour le visa de regroupement familial et première étape de communication au quotidien.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'Certificat A1 (Débutant)',
            subtext: 'Préparation Goethe-Zertifikat / ÖSD A1',
          },
          duration: {
            icon: 'duration',
            label: 'Durée',
            value: '5 à 6 semaines',
            subtext: '18 séances par semaine · Intensif',
          },
          schedule: {
            icon: 'schedule',
            label: 'Planning',
            value: 'Lundi – Vendredi',
            subtext: '4 créneaux quotidiens au choix',
          },
          pricing: {
            icon: 'pricing',
            label: 'Tarif',
            value: '1 300 DH / mois',
            subtext: 'Supports et examens blancs inclus',
          },
        },
      },
      A2: {
        code: 'A2',
        badge: 'Niveau Élémentaire',
        title: 'Allemand élémentaire · A2',
        outcome: 'Consolide vos bases, permet de tenir des conversations courantes et prépare l’accès direct au niveau B1.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'Certificat A2 (Élémentaire)',
            subtext: 'Préparation Goethe-Zertifikat / ÖSD A2',
          },
          duration: {
            icon: 'duration',
            label: 'Durée',
            value: '6 semaines',
            subtext: '18 séances par semaine · Intensif',
          },
          schedule: {
            icon: 'schedule',
            label: 'Planning',
            value: 'Lundi – Vendredi',
            subtext: '4 créneaux quotidiens au choix',
          },
          pricing: {
            icon: 'pricing',
            label: 'Tarif',
            value: '1 300 DH / mois',
            subtext: 'Supports et examens blancs inclus',
          },
        },
      },
      B1: {
        code: 'B1',
        badge: 'Niveau Intermédiaire',
        title: 'Allemand intermédiaire · B1',
        outcome: 'Niveau clé exigé pour les visas de travail, les contrats de formation Ausbildung et les dossiers d’études.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'Certificat B1 (Autonomie)',
            subtext: 'Indispensable visa travail & études',
          },
          duration: {
            icon: 'duration',
            label: 'Durée',
            value: '8 semaines',
            subtext: '18 séances par semaine · Approfondi',
          },
          schedule: {
            icon: 'schedule',
            label: 'Planning',
            value: 'Lundi – Vendredi',
            subtext: '4 créneaux quotidiens au choix',
          },
          pricing: {
            icon: 'pricing',
            label: 'Tarif',
            value: '1 400 DH / mois',
            subtext: 'Entraînement intensif aux 4 épreuves',
          },
        },
      },
      B2: {
        code: 'B2',
        badge: 'Niveau Avancé',
        title: 'Allemand avancé · B2',
        outcome: 'Exigé pour les professionnels de santé, les ingénieurs et les admissions universitaires en master en Allemagne.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'Certificat B2 (Professionnel)',
            subtext: 'Requis santé, ingénierie & master',
          },
          duration: {
            icon: 'duration',
            label: 'Durée',
            value: '8 à 10 semaines',
            subtext: '18 séances par semaine · Perfectionnement',
          },
          schedule: {
            icon: 'schedule',
            label: 'Planning',
            value: 'Lundi – Vendredi',
            subtext: '4 créneaux quotidiens au choix',
          },
          pricing: {
            icon: 'pricing',
            label: 'Tarif',
            value: '1 500 DH / mois',
            subtext: 'Simulation d’examen & correction orale',
          },
        },
      },
    },
    features: [
      'Effectifs garantis : 8 à 12 apprenants par groupe',
      'Matériel pédagogique officiel inclus',
      'Laboratoire de conversation & simulations orales',
    ],
    featuresLabel: 'Garanties',
    cta: 'Réserver une place pour ce niveau',
  },
  en: {
    kicker: '03 / Levels, duration & pricing · Agadir',
    titleLead: 'Information about our',
    titleAccent: 'German courses',
    subtitle: 'A structured, transparent learning framework with official certification and milestone progression.',
    pricePeriod: '/ month',
    levels: {
      A1: {
        code: 'A1',
        badge: 'Beginner Level',
        title: 'Basic German · A1',
        outcome: 'Essential for family reunification visas and the first milestone in daily German conversation.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'A1 Certification (Basic German)',
            subtext: 'Goethe-Zertifikat / ÖSD A1 preparation',
          },
          duration: {
            icon: 'duration',
            label: 'Duration',
            value: '5 to 6 weeks',
            subtext: '18 lessons per week · Intensive',
          },
          schedule: {
            icon: 'schedule',
            label: 'Schedule',
            value: 'Mon – Fri',
            subtext: '4 daily timeslots available',
          },
          pricing: {
            icon: 'pricing',
            label: 'Pricing',
            value: '1300 DH / month',
            subtext: 'Learning materials & mock tests included',
          },
        },
      },
      A2: {
        code: 'A2',
        badge: 'Elementary Level',
        title: 'Elementary German · A2',
        outcome: 'Builds fluency for routine conversations and establishes the baseline required for B1.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'A2 Certification (Elementary)',
            subtext: 'Goethe-Zertifikat / ÖSD A2 preparation',
          },
          duration: {
            icon: 'duration',
            label: 'Duration',
            value: '6 weeks',
            subtext: '18 lessons per week · Intensive',
          },
          schedule: {
            icon: 'schedule',
            label: 'Schedule',
            value: 'Mon – Fri',
            subtext: '4 daily timeslots available',
          },
          pricing: {
            icon: 'pricing',
            label: 'Pricing',
            value: '1300 DH / month',
            subtext: 'Learning materials & mock tests included',
          },
        },
      },
      B1: {
        code: 'B1',
        badge: 'Intermediate Level',
        title: 'Intermediate German · B1',
        outcome: 'Crucial milestone required for German work visas, Ausbildung vocational training, and university pathways.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'B1 Certification (Independent)',
            subtext: 'Essential for study & work visas',
          },
          duration: {
            icon: 'duration',
            label: 'Duration',
            value: '8 weeks',
            subtext: '18 lessons per week · In-depth',
          },
          schedule: {
            icon: 'schedule',
            label: 'Schedule',
            value: 'Mon – Fri',
            subtext: '4 daily timeslots available',
          },
          pricing: {
            icon: 'pricing',
            label: 'Pricing',
            value: '1400 DH / month',
            subtext: 'Targeted drills across all 4 modules',
          },
        },
      },
      B2: {
        code: 'B2',
        badge: 'Upper Intermediate',
        title: 'Advanced German · B2',
        outcome: 'Mandatory standard for healthcare specialists, engineers, and master degree admissions in Germany.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'Certification',
            value: 'B2 Certification (Professional)',
            subtext: 'Required for medical, tech & master programs',
          },
          duration: {
            icon: 'duration',
            label: 'Duration',
            value: '8 to 10 weeks',
            subtext: '18 lessons per week · Advanced fluency',
          },
          schedule: {
            icon: 'schedule',
            label: 'Schedule',
            value: 'Mon – Fri',
            subtext: '4 daily timeslots available',
          },
          pricing: {
            icon: 'pricing',
            label: 'Pricing',
            value: '1500 DH / month',
            subtext: 'Exam simulation & oral coaching',
          },
        },
      },
    },
    features: [
      'Guaranteed small groups: 8 to 12 students max',
      'Official study guides & digital resources included',
      'Dedicated conversation lab & speaking practice',
    ],
    featuresLabel: 'Guarantees',
    cta: 'Book your place for this level',
  },
  ar: {
    kicker: '03 / المستويات والمدة والأسعار · أكادير',
    titleLead: 'معلومات عن دوراتنا في',
    titleAccent: 'اللغة الألمانية',
    subtitle: 'إطار تعليمي شفاف ومحكم يضمن التدرج المنهجي والاستعداد للاختبارات المعترف بها دولياً.',
    pricePeriod: '/ شهرياً',
    levels: {
      A1: {
        code: 'A1',
        badge: 'مستوى المبتدئين',
        title: 'الألمانية للمبتدئين · A1',
        outcome: 'مطلوب لملفات التجمع العائلي وأول خطوة عملية للتواصل اليومي باللغة الألمانية.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'الشهادة',
            value: 'شهادة A1 (ألمانية أساسية)',
            subtext: 'تحضير لاختبارات Goethe-Zertifikat / ÖSD A1',
          },
          duration: {
            icon: 'duration',
            label: 'المدة',
            value: '5 إلى 6 أسابيع',
            subtext: '18 حصة أسبوعياً · مسار مكثف',
          },
          schedule: {
            icon: 'schedule',
            label: 'التوقيت',
            value: 'الإثنين إلى الجمعة',
            subtext: '4 فترات يومية متاحة للاختيار',
          },
          pricing: {
            icon: 'pricing',
            label: 'السعر',
            value: '1300 درهم / شهر',
            subtext: 'شامل المقررات والامتحانات التجريبية',
          },
        },
      },
      A2: {
        code: 'A2',
        badge: 'المستوى الأساسي',
        title: 'الألمانية التأسيسية · A2',
        outcome: 'يرسخ القواعد ويمكنك من خوض حوارات متقدمة والتحضير المباشر للمستوى B1.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'الشهادة',
            value: 'شهادة A2 (المستوى التأسيسي)',
            subtext: 'تحضير لاختبارات Goethe-Zertifikat / ÖSD A2',
          },
          duration: {
            icon: 'duration',
            label: 'المدة',
            value: '6 أسابيع',
            subtext: '18 حصة أسبوعياً · مسار مكثف',
          },
          schedule: {
            icon: 'schedule',
            label: 'التوقيت',
            value: 'الإثنين إلى الجمعة',
            subtext: '4 فترات يومية متاحة للاختيار',
          },
          pricing: {
            icon: 'pricing',
            label: 'السعر',
            value: '1300 درهم / شهر',
            subtext: 'شامل المقررات والامتحانات التجريبية',
          },
        },
      },
      B1: {
        code: 'B1',
        badge: 'المستوى المتوسط',
        title: 'الألمانية المتوسطة · B1',
        outcome: 'مستوى حاسم ومطلوب لفيزا العمل وعقود التكوين المهني (Ausbildung) والدراسة.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'الشهادة',
            value: 'شهادة B1 (الاستقلالية اللغوية)',
            subtext: 'مطلوب لملفات العمل وتأشيرة الدراسة',
          },
          duration: {
            icon: 'duration',
            label: 'المدة',
            value: '8 أسابيع',
            subtext: '18 حصة أسبوعياً · تعميق لغوي',
          },
          schedule: {
            icon: 'schedule',
            label: 'التوقيت',
            value: 'الإثنين إلى الجمعة',
            subtext: '4 فترات يومية متاحة للاختيار',
          },
          pricing: {
            icon: 'pricing',
            label: 'السعر',
            value: '1400 درهم / شهر',
            subtext: 'تدريب مكثف على الأقسام الأربعة للاختبار',
          },
        },
      },
      B2: {
        code: 'B2',
        badge: 'المستوى المتقدم',
        title: 'الألمانية المتقدمة · B2',
        outcome: 'شرط أساسي للأطباء والممرضين والمهندسين والقبول في برامج الماستر بألمانيا.',
        cards: {
          certification: {
            icon: 'certification',
            label: 'الشهادة',
            value: 'شهادة B2 (المستوى المهني)',
            subtext: 'مطلوب للمهن الطبية والهندسة والماستر',
          },
          duration: {
            icon: 'duration',
            label: 'المدة',
            value: '8 إلى 10 أسابيع',
            subtext: '18 حصة أسبوعياً · طلاقة واحتراف',
          },
          schedule: {
            icon: 'schedule',
            label: 'التوقيت',
            value: 'الإثنين إلى الجمعة',
            subtext: '4 فترات يومية متاحة للاختيار',
          },
          pricing: {
            icon: 'pricing',
            label: 'السعر',
            value: '1500 درهم / شهر',
            subtext: 'محاكاة للامتحانات ومرافقة فردية شفوية',
          },
        },
      },
    },
    features: [
      'مجموعات صغيرة مضمونة: 8 إلى 12 متعلماً كحد أقصى',
      'المقررات والوسائط التعليمية الرسمية مشمولة',
      'مختبر المحادثة الحية وتدريب مكثف على التحدث',
    ],
    featuresLabel: 'الضمانات',
    cta: 'احجز مقعدك في هذا المستوى',
  },
}

export const groupSchedulesData: Record<Locale, GroupSchedulesCopy> = {
  fr: {
    kicker: '04 / Horaires & créneaux · Agadir',
    titleLead: 'Nos groupes & horaires',
    titleAccent: '– Agadir',
    subtitle: 'Quatre créneaux quotidiens pour concilier l’apprentissage de l’allemand avec vos études ou votre travail.',
    labels: {
      rhythm: 'Rythme',
      duration: 'Durée',
      capacity: 'Effectif',
      daysAria: 'Jours de cours',
    },
    cohorts: [
      {
        id: 'slot-morning',
        time: '10:00 – 12:30',
        periodTag: 'Matin',
        title: 'Groupes du matin',
        audience: 'Étudiants & créneaux libres',
        description: 'Démarrez votre journée avec 2h30 d’immersion active. Idéal pour assimiler la grammaire en direct et pratiquer les automatismes oraux en petits groupes.',
        rhythm: '5 séances / semaine',
        duration: '2h30 / séance',
        capacity: '8 à 12 apprenants',
        status: 'Inscriptions ouvertes',
        days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'],
        cta: 'Choisir ce créneau',
      },
      {
        id: 'slot-midday',
        time: '13:00 – 15:30',
        periodTag: 'Midi',
        title: 'Groupes de midi',
        audience: 'Reconversion & horaires flexibles',
        description: 'Un créneau intermédiaire parfaitement équilibré pour progresser sereinement sans empiéter sur vos matinées ni sur vos soirées.',
        rhythm: '5 séances / semaine',
        duration: '2h30 / séance',
        capacity: '8 à 12 apprenants',
        status: 'Inscriptions ouvertes',
        days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'],
        cta: 'Choisir ce créneau',
      },
      {
        id: 'slot-afternoon',
        time: '16:00 – 18:00',
        periodTag: 'Après-midi',
        title: 'Groupes de l’après-midi',
        audience: 'Lycéens & universitaires',
        description: 'Le créneau privilégié dès la sortie des cours. Entraînement axé sur la compréhension de l’oral, l’expression spontanée et les examens officiels.',
        rhythm: '5 séances / semaine',
        duration: '2h00 / séance',
        capacity: '8 à 12 apprenants',
        status: 'Places limitées',
        days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'],
        cta: 'Choisir ce créneau',
      },
      {
        id: 'slot-evening',
        time: '19:00 – 21:30',
        periodTag: 'Soir',
        title: 'Groupes du soir',
        audience: 'Salariés & professionnels actifs',
        description: 'Conçu sur mesure pour les personnes en activité. Progressez intensément après vos heures de bureau avec un accompagnement rigoureux et bienveillant.',
        rhythm: '5 séances / semaine',
        duration: '2h30 / séance',
        capacity: '8 à 12 apprenants',
        status: 'Forte demande',
        days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'],
        cta: 'Choisir ce créneau',
      },
    ],
    note: 'Besoin d’un horaire personnalisé ou d’un bilan de niveau ? Contactez notre équipe à Agadir.',
  },
  en: {
    kicker: '04 / Schedules & Cohorts · Agadir',
    titleLead: 'Our groups & schedules',
    titleAccent: '– Agadir',
    subtitle: 'Four daily timeslots so your German journey fits naturally around your studies or work life.',
    labels: {
      rhythm: 'Pace',
      duration: 'Session length',
      capacity: 'Class size',
      daysAria: 'Class days',
    },
    cohorts: [
      {
        id: 'slot-morning',
        time: '10:00 – 12:30',
        periodTag: 'Morning',
        title: 'Morning groups',
        audience: 'Students & flexible schedules',
        description: 'Start your day with 2.5 hours of active German immersion. Ideal for absorbing grammar structures and speaking with confidence in small cohorts.',
        rhythm: '5 sessions / week',
        duration: '2h30 / session',
        capacity: '8 to 12 learners',
        status: 'Enrollment open',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        cta: 'Choose this slot',
      },
      {
        id: 'slot-midday',
        time: '13:00 – 15:30',
        periodTag: 'Midday',
        title: 'Midday groups',
        audience: 'Career changers & adaptable hours',
        description: 'A balanced midday window allowing you to build solid German competence without disrupting your early mornings or evenings.',
        rhythm: '5 sessions / week',
        duration: '2h30 / session',
        capacity: '8 to 12 learners',
        status: 'Enrollment open',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        cta: 'Choose this slot',
      },
      {
        id: 'slot-afternoon',
        time: '16:00 – 18:00',
        periodTag: 'Afternoon',
        title: 'Afternoon groups',
        audience: 'High school & college students',
        description: 'The preferred slot right after school or lectures. Focused on active listening, spontaneous speaking and official exam practice.',
        rhythm: '5 sessions / week',
        duration: '2h00 / session',
        capacity: '8 to 12 learners',
        status: 'Limited seats',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        cta: 'Choose this slot',
      },
      {
        id: 'slot-evening',
        time: '19:00 – 21:30',
        periodTag: 'Evening',
        title: 'Evening groups',
        audience: 'Working professionals & employees',
        description: 'Tailored for professionals working full-time. Advance quickly after office hours with focused, high-energy coaching.',
        rhythm: '5 sessions / week',
        duration: '2h30 / session',
        capacity: '8 to 12 learners',
        status: 'High demand',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        cta: 'Choose this slot',
      },
    ],
    note: 'Looking for tailored hours or an initial level assessment? Reach out to our Agadir team.',
  },
  ar: {
    kicker: '04 / المواعيد والمجموعات · أكادير',
    titleLead: 'مجموعاتنا ومواعيد الحصص',
    titleAccent: '– أكادير',
    subtitle: 'أربع فترات يومية تناسب التزاماتك الدراسية أو المهنية وتضمن لك تقدماً مستمراً.',
    labels: {
      rhythm: 'الوتيرة',
      duration: 'مدة الحصة',
      capacity: 'المقاعد',
      daysAria: 'أيام الدراسة',
    },
    cohorts: [
      {
        id: 'slot-morning',
        time: '10:00 – 12:30',
        periodTag: 'صباحاً',
        title: 'مجموعات الصباح',
        audience: 'للطلبة وأصحاب الأوقات المرنة',
        description: 'ابدأ يومك بساعتين ونصف من التعلم التفاعلي المركز. مثالية لاستيعاب القواعد والتدرب على المحادثة في مجموعات صغيرة.',
        rhythm: '5 حصص / أسبوعياً',
        duration: 'ساعتان ونصف / حصة',
        capacity: '8 إلى 12 متعلماً',
        status: 'التسجيل مفتوح',
        days: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
        cta: 'اختر هذه الفترة',
      },
      {
        id: 'slot-midday',
        time: '13:00 – 15:30',
        periodTag: 'ظهراً',
        title: 'مجموعات الظهيرة',
        audience: 'لتغيير المسار والمهن الحرة',
        description: 'توقيت متوازن في منتصف اليوم يتيح لك تعلم الألمانية بثبات دون التأثير على التزاماتك الصباحية أو المسائية.',
        rhythm: '5 حصص / أسبوعياً',
        duration: 'ساعتان ونصف / حصة',
        capacity: '8 إلى 12 متعلماً',
        status: 'التسجيل مفتوح',
        days: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
        cta: 'اختر هذه الفترة',
      },
      {
        id: 'slot-afternoon',
        time: '16:00 – 18:00',
        periodTag: 'بعد الزوال',
        title: 'مجموعات بعد الزوال',
        audience: 'لتلاميذ الثانوي وطلبة الجامعة',
        description: 'الفترة المفضلة مباشرة بعد انتهاء الحصص الدراسية. تركيز خاص على الفهم الشفوي والتحضير للامتحانات الرسمية.',
        rhythm: '5 حصص / أسبوعياً',
        duration: 'ساعتان / حصة',
        capacity: '8 إلى 12 متعلماً',
        status: 'مقاعد محدودة',
        days: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
        cta: 'اختر هذه الفترة',
      },
      {
        id: 'slot-evening',
        time: '19:00 – 21:30',
        periodTag: 'مساءً',
        title: 'مجموعات المساء',
        audience: 'للموظفين والمهنيين العاملين',
        description: 'مصممة خصيصاً للعاملين وأصحاب الوظائف النهارية. طور لغتك الألمانية بعد أوقات العمل في بيئة احترافية ومحفزة.',
        rhythm: '5 حصص / أسبوعياً',
        duration: 'ساعتان ونصف / حصة',
        capacity: '8 إلى 12 متعلماً',
        status: 'إقبال مرتفع',
        days: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
        cta: 'اختر هذه الفترة',
      },
    ],
    note: 'هل تحتاج إلى توقيت مخصص أو تحديد لمستواك الحالي؟ تواصل مع فريقنا في أكادير.',
  },
}

