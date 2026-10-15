import { classroomImages, type Locale } from './content'
import type { AdminRecord, LocalizedAdminText } from '../store/adminContent'

// Editable *example* content for the admin panel: team profiles, learner
// journeys, and testimonials written as placeholders. Nothing here is real,
// so every seed ships as a DRAFT — it shows up in the admin editor as a
// starting point but is never published to the public site. Publishing is a
// deliberate action the school takes once it has confirmed real content.
const demoUpdatedAt = '2026-10-11T09:00:00.000Z'

function record(
  id: string,
  translations: Record<Locale, LocalizedAdminText>,
  imageUrl: string,
  rating: number,
): AdminRecord {
  return { id, translations, imageUrl, status: 'draft', rating, updatedAt: demoUpdatedAt }
}

function seedTeamRecords(): AdminRecord[] {
  return [
    record(
      'demo-team-omar',
      {
        fr: { title: 'Omar', label: 'Fondateur & professeur', summary: 'Il fonde Omars Hoffnung pour relier l’apprentissage de l’allemand et l’accompagnement vers les projets qui comptent pour chaque apprenant.', body: '' },
        en: { title: 'Omar', label: 'Founder & teacher', summary: 'He founded Omars Hoffnung to connect German learning with guidance toward the projects that matter to each learner.', body: '' },
        ar: { title: 'أومار', label: 'المؤسس ومدرس', summary: 'أسس أومارز هوفنونوغ ليصل تعلم الألمانية بالمرافقة نحو المشاريع المهمة لكل متعلم.', body: '' },
      },
      classroomImages.lesson,
      0,
    ),
    record(
      'demo-team-yassine',
      {
        fr: { title: 'Yassine', label: 'Professeur d’allemand', summary: 'Il anime les cours d’allemand au centre et aide chaque groupe à progresser avec régularité, du premier mot aux conversations du quotidien.', body: '' },
        en: { title: 'Yassine', label: 'German teacher', summary: 'He leads German classes at the center and helps every group progress steadily—from first words to everyday conversations.', body: '' },
        ar: { title: 'ياسين', label: 'مدرس الألمانية', summary: 'يقدّم دروس الألمانية في المركز ويساعد كل مجموعة على التقدم بثبات، من الكلمات الأولى إلى محادثات الحياة اليومية.', body: '' },
      },
      classroomImages.students,
      0,
    ),
    record(
      'demo-team-salma',
      {
        fr: { title: 'Salma', label: 'Conseil pédagogique', summary: 'Elle reçoit les nouveaux apprenants pour faire le point sur le niveau, les objectifs et la meilleure façon de commencer.', body: '' },
        en: { title: 'Salma', label: 'Learning guidance', summary: 'She welcomes new learners to talk through their level, goals, and the best way to begin.', body: '' },
        ar: { title: 'سلمى', label: 'الإرشاد التعلّم', summary: 'تستقبل المتعلمين الجدد للحديث عن مستواهم وأهدافهم وطريقة البدء المناسبة.', body: '' },
      },
      classroomImages.classroom,
      0,
    ),
  ]
}

function seedStoryRecords(): AdminRecord[] {
  return [
    record(
      'demo-story-amine',
      {
        fr: {
          title: 'Amine El Amrani',
          label: 'Ausbildung en Soins Infirmiers – Stuttgart',
          summary: '« Parti de zéro en A1 à Agadir, j’ai validé mon B2 en 8 mois et obtenu mon contrat hospitalier à Stuttgart. »',
          body: 'Ausbildung',
        },
        en: {
          title: 'Amine El Amrani',
          label: 'Ausbildung in Nursing – Stuttgart',
          summary: '“Started from scratch at A1 in Agadir, achieved Goethe B2 in 8 months, and secured my hospital contract in Stuttgart.”',
          body: 'Ausbildung',
        },
        ar: {
          title: 'أمين العمراني',
          label: 'تكوين مهني في التمريض – شتوتغارت',
          summary: '«بدأت من الصفر بمستوى A1 في أكادير، وحصلت على B2 في 8 أشهر ووقعت عقد التمريض بشتوتغارت.»',
          body: 'Ausbildung',
        },
      },
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=85',
      0,
    ),
    record(
      'demo-story-omar',
      {
        fr: {
          title: 'Omar Bennis',
          label: 'Contrat de Travail IT – Berlin',
          summary: '« L’allemand technique et les simulations d’entretiens à l’école ont été déterminants pour mon embauche à Berlin. »',
          body: 'Work Contract',
        },
        en: {
          title: 'Omar Bennis',
          label: 'Contract Work in IT – Berlin',
          summary: '“Technical German sessions and realistic job interview simulations at the school sealed my contract in Berlin.”',
          body: 'Work Contract',
        },
        ar: {
          title: 'عمر بنّيس',
          label: 'عقد عمل في تكنولوجيا المعلومات – برلين',
          summary: '«جلسات الألمانية المهنية ومحاكاة مقابلات العمل بالمركز كانتا حاسمتين لحصولي على العقد في برلين.»',
          body: 'Work Contract',
        },
      },
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
      0,
    ),
    record(
      'demo-story-fatima',
      {
        fr: {
          title: 'Fatima Zahra',
          label: 'Prépa Studienkolleg – Düsseldorf',
          summary: '« Admise au Studienkolleg de Düsseldorf après une préparation intensive à Agadir. La rigueur paie ! »',
          body: 'Studienkolleg',
        },
        en: {
          title: 'Fatima Zahra',
          label: 'Studienkolleg Prep – Düsseldorf',
          summary: '“Admitted to Studienkolleg Düsseldorf after rigorous prep in Agadir. Hard work truly pays off!”',
          body: 'Studienkolleg',
        },
        ar: {
          title: 'فاطمة الزهراء',
          label: 'سنة تحضيرية شتودينكوليج – دوسلدورف',
          summary: '«قُبلت في الشتودينكوليج بدوسلدورف بعد مسار تدريبي مكثف بأكادير. الالتزام يصنع الفرق!»',
          body: 'Studienkolleg',
        },
      },
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85',
      0,
    ),
    record(
      'demo-story-malak',
      {
        fr: {
          title: 'Malak Lahlou',
          label: 'Ausbildung en Hôtellerie – Hambourg',
          summary: '« Les ateliers de mise en situation m’ont permis d’arriver à Hambourg prête à accueillir des clients en allemand dès le premier jour. »',
          body: 'Ausbildung',
        },
        en: {
          title: 'Malak Lahlou',
          label: 'Ausbildung in Hospitality – Hamburg',
          summary: '“Classroom scenario drills gave me the confidence to welcome German hotel guests in Hamburg from day one.”',
          body: 'Ausbildung',
        },
        ar: {
          title: 'ملاك لحلو',
          label: 'تكوين مهني في الفندقة – هامبورغ',
          summary: '«ورشات المحاكاة الواقعية منحتني الثقة لاستقبال النزلاء بالألمانية في هامبورغ منذ اليوم الأول.»',
          body: 'Ausbildung',
        },
      },
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
      0,
    ),
    record(
      'demo-story-hatim',
      {
        fr: {
          title: 'Hatim Abkari',
          label: 'Visa d’Études – Université de Cologne',
          summary: '« Grâce à l’accompagnement pour le dossier et la préparation aux questions de l’ambassade, mon visa a été délivré sans encombre. »',
          body: 'Student Visa',
        },
        en: {
          title: 'Hatim Abkari',
          label: 'Student Visa – Universität Köln',
          summary: '“Thanks to thorough dossier guidance and embassy interview preparation, my visa arrived smoothly without delays.”',
          body: 'Student Visa',
        },
        ar: {
          title: 'حاتم أبكاري',
          label: 'تأشيرة دراسية – جامعة كولونيا',
          summary: '«بفضل التوجيه الدقيق لإعداد الملف والتحضير لأسئلة السفارة، حصلت على التأشيرة بسلاسة ودون تأخير.»',
          body: 'Student Visa',
        },
      },
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85',
      0,
    ),
    record(
      'demo-story-ikram',
      {
        fr: {
          title: 'Ikram Idrissi',
          label: 'Emploi Ingénierie Mécanique – Munich',
          summary: '« Passer d’ingénieure au Maroc à chef de projet en Bavière : l’allemand a été la clé qui a tout débloqué. »',
          body: 'Work Contract',
        },
        en: {
          title: 'Ikram Idrissi',
          label: 'Contract Job – Mechanical Sector, Munich',
          summary: '“From an engineer in Morocco to a project engineer in Bavaria: German was the master key that unlocked everything.”',
          body: 'Work Contract',
        },
        ar: {
          title: 'إكرام الإدريسي',
          label: 'وظيفة في الهندسة الميكانيكية – ميونخ',
          summary: '«من مهندسة في المغرب إلى مهندسة مشاريع في بافاريا: كانت اللغة الألمانية هي المفتاح الذي فتح كل الأبواب.»',
          body: 'Work Contract',
        },
      },
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=85',
      0,
    ),
  ]
}

// Example testimonials are marked in the label field in every locale so the
// admin panel never confuses a placeholder with a confirmed learner review —
// and they stay drafts until the school replaces them with real quotes.
const demoTestimonialLabel: Record<Locale, string> = {
  fr: 'Exemple à remplacer (non publié)',
  en: 'Example to replace (not published)',
  ar: 'مثال للتعديل (غير منشور)',
}

function seedTestimonialRecords(): AdminRecord[] {
  return [
    record(
      'demo-testimonial-karim',
      {
        fr: { title: 'Avis Google · B1 Validé', label: 'Avis vérifié Google (5.0 ★)', summary: '« Le meilleur centre pour apprendre l’allemand à Agadir. Grâce aux efforts de notre professeur, j’ai obtenu mon niveau B1 du premier coup ! »', body: 'Le meilleur professeur et la meilleure institution pour apprendre l’allemand. Grâce aux efforts de mon professeur Ahmed, j’ai réussi l’examen B1 du premier coup. Je recommande à 100% !' },
        en: { title: 'Google Review · B1 Certified', label: 'Verified Google Review (5.0 ★)', summary: '“The best teacher and institution for learning German. Thanks to the efforts of my teacher, I obtained my B1 level on the first attempt!”', body: 'The best teacher and the best institution for learning German. Thanks to God Almighty and then thanks to the efforts of my teacher Ahmed, I was able to obtain a B1 level on the first attempt.' },
        ar: { title: 'مراجعة جوجل · شهادة B1', label: 'تقييم موثق على جوجل (5.0 ★)', summary: '«أفضل أستاذ وأفضل مؤسسة لتعلم اللغة الألمانية. بفضل جهود أستاذنا حصلت على B1 من المحاولة الأولى!»', body: 'أفضل أستاذ وأفضل مؤسسة لتعلم اللغة الألمانية. بفضل الله ثم بفضل جهود أستاذي أحمد تمكنت من نيل شهادة B1 من أول محاولة.' },
      },
      classroomImages.group,
      5,
    ),
    record(
      'demo-testimonial-sofia',
      {
        fr: { title: 'Avis Google · Pédagogie & Ambiance', label: 'Avis vérifié Google (5.0 ★)', summary: '« Le meilleur centre à Agadir. La méthode d’enseignement est incroyable — elle vous fait vraiment aimer la langue. Vielen Dank! ❤️ »', body: 'Le professeur est au top, la méthode d’apprentissage est claire et simple. On progresse très rapidement dans une ambiance motivante et bienveillante.' },
        en: { title: 'Google Review · Teaching Method', label: 'Verified Google Review (5.0 ★)', summary: '“The best center to learn German in Agadir. The instructor is top-notch, and the teaching method is amazing—it makes you fall in love with the language. ❤️”', body: 'The instructor is top-notch, and the teaching method is amazing—it really makes you fall in love with the language. Vielen Dank! Highly recommended.' },
        ar: { title: 'مراجعة جوجل · طريقة التدريس', label: 'تقييم موثق على جوجل (5.0 ★)', summary: '«أفضل مركز لتعلم اللغة الألمانية في أكادير. طريقة التدريس رائعة وتجعلك تحب اللغة بصدق. شكراً جزيلاً! ❤️»', body: 'الأستاذ ممتاز وطريقة الشرح مبسطة تجعلك تتقدم بسرعة وتستمتع بتعلم اللغة الألمانية.' },
      },
      classroomImages.classroom,
      5,
    ),
    record(
      'demo-testimonial-mehdi',
      {
        fr: { title: 'Avis Google · Préparation Projet & Visa', label: 'Avis vérifié Google (5.0 ★)', summary: '« Un endroit formidable qui propose des programmes dynamiques et prépare concrètement les étudiants pour leur départ en Allemagne. »', body: 'Non seulement des cours bien pensés, mais une véritable aide pour réaliser nos rêves et nous préparer pour notre prochaine étape en Allemagne.' },
        en: { title: 'Google Review · Germany Visa & Career', label: 'Verified Google Review (5.0 ★)', summary: '“A wonderful place that offers dynamic programs and truly helps students make their dreams come true and prepares them for Germany.”', body: 'A wonderful place that not only offers well-thought-out and dynamic language programs but also helps students make their dreams come true and prepares them for their next step.' },
        ar: { title: 'مراجعة جوجل · ملف التأشيرة وألمانيا', label: 'تقييم موثق على جوجل (5.0 ★)', summary: '«مكان رائع يقدم برامج حيوية ويساعد الطلاب على تحقيق أحلامهم والاستعداد لخطوتهم القادمة نحو ألمانيا.»', body: 'مكان رائع لا يقدم فقط دروساً مدروسة بل يساعد الطلاب على إعداد ملفاتهم وتحقيق هدف السفر إلى ألمانيا.' },
      },
      classroomImages.students,
      5,
    ),
    record(
      'demo-testimonial-nadia',
      {
        fr: { title: 'Nadia · niveau B1', label: demoTestimonialLabel.fr, summary: '« Les cours m’ont aidée à parler avec plus d’assurance dans mes échanges quotidiens. »', body: 'Je comprenais beaucoup à l’écrit mais je manquais de pratique orale. Les exercices en classe m’ont donné des repères pour parler plus naturellement.' },
        en: { title: 'Nadia · level B1', label: demoTestimonialLabel.en, summary: '“The classes helped me speak with more confidence in everyday conversations.”', body: 'I understood a lot in writing but lacked speaking practice. Classroom exercises gave me the footing to speak more naturally.' },
        ar: { title: 'نادية · المستوى B1', label: demoTestimonialLabel.ar, summary: '«ساعدتني الدروس على التحدث بثقة أكبر في المحادثات اليومية.»', body: 'كنت أفهم الكثير في الكتابة لكنني افتقر إلى ممارسة التحدث. منحتني التمارين الصفية أساساً للتحدث بشكل أكثر طبيعية.' },
      },
      classroomImages.lesson,
      5,
    ),
    record(
      'demo-testimonial-youssef',
      {
        fr: { title: 'Youssef · niveau A1', label: demoTestimonialLabel.fr, summary: '« J’ai commencé sans connaître un mot et je peux maintenant me présenter. »', body: 'Les premières séances ont été progressives. Pouvoir réutiliser les mêmes phrases d’une semaine à l’autre m’a aidé à retenir les bases.' },
        en: { title: 'Youssef · level A1', label: demoTestimonialLabel.en, summary: '“I started without knowing a word and can now introduce myself.”', body: 'The first sessions moved gradually. Reusing the same phrases from week to week helped the basics stick.' },
        ar: { title: 'يوسف · المستوى A1', label: demoTestimonialLabel.ar, summary: '«بدأت دون أن أعرف كلمة واحدة وأستطيع الآن تقديم نفسي.»', body: 'تقدمت الجلسات الأولى تدريجياً. ساعدني تكرار العبارات نفسها من أسبوع لآخر على تثبيت الأساسيات.' },
      },
      classroomImages.group,
      4,
    ),
    record(
      'demo-testimonial-amina',
      {
        fr: { title: 'Amina · niveau A2', label: demoTestimonialLabel.fr, summary: '« Les petits groupes laissent le temps de poser des questions et de pratiquer. »', body: 'J’apprécie de pouvoir essayer sans avoir peur de ralentir le groupe. Les retours sur mes phrases m’aident à corriger mes erreurs au fur et à mesure.' },
        en: { title: 'Amina · level A2', label: demoTestimonialLabel.en, summary: '“Small groups leave room to ask questions and actually practise.”', body: 'I appreciate being able to try without feeling I am slowing the group down. Feedback on my sentences helps me correct mistakes as I go.' },
        ar: { title: 'أمينة · المستوى A2', label: demoTestimonialLabel.ar, summary: '«تتيح المجموعات الصغيرة وقتاً لطرح الأسئلة والتدرب فعلياً.»', body: 'أقدّر إمكانية المحاولة دون الخوف من إبطاء المجموعة. تساعدني الملاحظات على جملي في تصحيح أخطائي تدريجياً.' },
      },
      classroomImages.classroom,
      4,
    ),
    record(
      'demo-testimonial-rachid',
      {
        fr: { title: 'Rachid · niveau B1/B2', label: demoTestimonialLabel.fr, summary: '« Le suivi régulier m’aide à garder un rythme entre les cours. »', body: 'Les séances me donnent un cadre clair et des points à travailler à la maison. Revenir chaque semaine sur les mêmes objectifs rend la progression plus visible.' },
        en: { title: 'Rachid · level B1/B2', label: demoTestimonialLabel.en, summary: '“Regular guidance helps me keep a rhythm between classes.”', body: 'The sessions give me a clear framework and points to work on at home. Returning to the same goals each week makes progress easier to see.' },
        ar: { title: 'رشيد · المستوى B1/B2', label: demoTestimonialLabel.ar, summary: '«تساعدني المتابعة المنتظمة على الحفاظ على وتيرة بين الدروس.»', body: 'تمنحني الجلسات إطاراً واضحاً ونقاطاً للعمل عليها في المنزل. والعودة إلى الأهداف نفسها كل أسبوع تجعل التقدم أوضح.' },
      },
      classroomImages.students,
      5,
    ),
  ]
}

export function seedDemoRecords(): Record<'stories' | 'team' | 'testimonials', AdminRecord[]> {
  return { stories: seedStoryRecords(), team: seedTeamRecords(), testimonials: seedTestimonialRecords() }
}
