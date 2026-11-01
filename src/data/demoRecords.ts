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
      'demo-story-studies',
      {
        fr: { title: 'De l’A1 au B1, pour préparer ses études en Allemagne', label: 'Parcours · Études', summary: 'Un parcours type structuré autour d’une pratique régulière : vocabulaire du quotidien, compréhension orale et préparation aux conversations universitaires.', body: '' },
        en: { title: 'From A1 to B1, preparing for studies in Germany', label: 'Journey · Studies', summary: 'A typical path built around steady practice: everyday vocabulary, listening skills, and preparation for university conversations.', body: '' },
        ar: { title: 'من A1 إلى B1 للاستعداد للدراسة في ألمانيا', label: 'رحلة · دراسة', summary: 'مسار معتاد يرتكز على الممارسة المنتظمة: مفردات يومية، مهارات استماع، واستعداد لمحادثات جامعية.', body: '' },
      },
      classroomImages.group,
      0,
    ),
    record(
      'demo-story-speaking',
      {
        fr: { title: 'Gagner en confiance à l’oral', label: 'Parcours · Oral', summary: 'Des sessions de conversation progressive pour sortir des manuels : se présenter, poser des questions, suivre une discussion.', body: '' },
        en: { title: 'Growing confidence in speaking', label: 'Journey · Speaking', summary: 'Progressive conversation sessions that move beyond textbooks: introduce yourself, ask questions, and follow a discussion.', body: '' },
        ar: { title: 'اكتساب الثقة في التحدث', label: 'رحلة · تحدث', summary: 'جلسات حوار تدريجية تتجاوز الكتب المدرسية: قدّم نفسك، اطرح أسئلة، وتابع النقاش.', body: '' },
      },
      classroomImages.classroom,
      0,
    ),
    record(
      'demo-story-work',
      {
        fr: { title: 'L’allemand pour le travail au quotidien', label: 'Parcours · Travail', summary: 'Se préparer aux situations professionnelles : emails simples, rendez-vous, présentations courtes et vocabulaire du secteur.', body: '' },
        en: { title: 'German for everyday work', label: 'Journey · Work', summary: 'Preparing for workplace situations: simple emails, appointments, short presentations, and sector vocabulary.', body: '' },
        ar: { title: 'الألمانية للعمل اليومي', label: 'رحلة · عمل', summary: 'الاستعداد لمواقف العمل: رسائل بسيطة، مواعيد، عروض قصيرة، ومفردات القطاع.', body: '' },
      },
      classroomImages.students,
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
        fr: { title: 'Karim · niveau A2', label: demoTestimonialLabel.fr, summary: '« L’équipe m’a aidé à choisir le bon niveau et à trouver un rythme que je peux tenir. »', body: 'Je craignais de me tromper de niveau. Après un échange simple, j’ai commencé avec le groupe qui me correspondait et je vois ma progression chaque semaine.' },
        en: { title: 'Karim · level A2', label: demoTestimonialLabel.en, summary: '“The team helped me pick the right level and a pace I can keep.”', body: 'I was worried about choosing the wrong level. After a short conversation, I joined the group that fit me, and I can see my progress every week.' },
        ar: { title: 'كريم · المستوى A2', label: demoTestimonialLabel.ar, summary: '«ساعدني الفريق في اختيار المستوى المناسب وإيقاع أستطيع الالتزام به.»', body: 'كنت أخاف من اختيار المستوى الخطأ. بعد حوار قصير، انضممت إلى المجموعة المناسبة وألاحظ تقدمي كل أسبوع.' },
      },
      classroomImages.group,
      5,
    ),
    record(
      'demo-testimonial-sofia',
      {
        fr: { title: 'Sofia · préparation orale', label: demoTestimonialLabel.fr, summary: '« Les conversations en cours m’ont aidée à parler sans tout traduire dans ma tête. »', body: 'Au début, je comprenais beaucoup mais je n’osais pas parler. Les exercices d’échange m’ont donné confiance pour de vraies conversations.' },
        en: { title: 'Sofia · speaking practice', label: demoTestimonialLabel.en, summary: '“In-class conversations helped me speak without translating everything in my head.”', body: 'At first I understood a lot but froze when speaking. The exchange exercises gave me confidence for real conversations.' },
        ar: { title: 'صوفيا · ممارسة التحدث', label: demoTestimonialLabel.ar, summary: '«ساعدتني المحادثات في الفصل على التحدث دون ترجمة كل شيء في ذهني.»', body: 'في البداية كنت أفهم الكثير لكنني أتردد في التحدث. أعطتني تمارين التبادل الثقة لمحادثات حقيقية.' },
      },
      classroomImages.classroom,
      4,
    ),
    record(
      'demo-testimonial-mehdi',
      {
        fr: { title: 'Mehdi · projet professionnel', label: demoTestimonialLabel.fr, summary: '« J’ai pu préparer mon entretien en allemand avec des mises en situation. »', body: 'Le centre m’a aidé à structurer ma présentation et à répéter les questions courantes. C’est exactement ce dont j’avais besoin pour postuler.' },
        en: { title: 'Mehdi · career plan', label: demoTestimonialLabel.en, summary: '“I could prepare my job interview in German with realistic practice.”', body: 'The center helped me structure my introduction and rehearse common questions—exactly what I needed to apply.' },
        ar: { title: 'مهدي · مشروع مهني', label: demoTestimonialLabel.ar, summary: '«استعددت لمقابلة العمل بالألمانية عبر محاكاة واقعية.»', body: 'ساعدني المركز في تنظيم عرضي ومحاكاة الأسئلة الشائعة — ما احتجته تماماً للتقديم.' },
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
