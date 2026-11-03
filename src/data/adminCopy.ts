import type { Locale } from './content'
import type { AdminCollection } from '../store/adminContent'
import type { LandingRole, LandingSectionId } from './landingRegistry'

export type AdminCopy = {
  brand: string; admin: string; dashboard: string; logout: string; backToSite: string
  collections: Record<AdminCollection, string> & { blog: string }; messages: string; media: string; settings: string; settingsNotice: string
  login: { title: string; subtitle: string; email: string; password: string; remember: string; submit: string; invalid: string; demo: string; demoBadge: string; demoCredentials: string; demoEmail: string; demoPassword: string; demoDisabled: string }
  dashboardTitle: string; dashboardIntro: string; stats: { courses: string; posts: string; team: string; messages: string }
  quickActions: string; recentActivity: string; emptyActivity: string; analyticsTitle: string; analyticsNote: string; analyticsSample: string; pending: string
  manager: { search: string; create: string; edit: string; delete: string; save: string; cancel: string; title: string; label: string; summary: string; body: string; image: string; imageAlt: string; status: string; rating: string; language: string; published: string; draft: string; empty: string; confirmDelete: string; created: string; updated: string; removed: string; missingTranslations: string; requiredFields: string; slugTaken: string; close: string }
  messageManager: { title: string; intro: string; empty: string; name: string; email: string; subject: string; date: string; unread: string; read: string; markRead: string; delete: string; demo: string }
  editor: { bold: string; italic: string; bulletList: string; orderedList: string; quote: string }
  wizard: { text: string; mediaStatus: string; image: string; content: string; publish: string; storage: string; next: string; back: string; invalidUrl: string; intro: string }
  subscribers: { title: string; intro: string; empty: string; count: string }
  mediaLibrary: { title: string; intro: string; search: string; allFolders: string; add: string; url: string; alt: string; folder: string; newFolder: string; save: string; cancel: string; edit: string; delete: string; copyUrl: string; copied: string; copyFailed: string; empty: string }
  landing: {
    title: string; intro: string; notice: string; language: string; modified: string; reset: string
    resetSection: string; edited: string; fields: string; preview: string; chooseImage: string; useImage: string
    revert: string
    invalidUrl: string; library: string
    sections: Record<LandingSectionId, string>
    roles: Record<LandingRole, string>
  }
  siteSettings: {
    tabs: { general: string; seo: string; theme: string; languages: string; users: string; email: string }
    intro: string; save: string; saved: string; reset: string
    general: { siteName: string; city: string; phoneDisplay: string; phoneHref: string; address: string; mapsQuery: string; instagramUrl: string; instagramHandle: string; contactEmail: string }
    seo: { defaultTitle: string; defaultDescription: string; keywords: string; routeTitle: string; routeDescription: string; articlesNote: string }
    theme: { primary: string; accent: string; radius: string; clear: string; invalidColor: string }
    languages: { enabled: string; default: string; console: string; consoleNote: string }
    users: { title: string; demoAccount: string; email: string; role: string; adminRole: string; notice: string }
    email: { smtpHost: string; smtpPort: string; smtpUser: string; fromEmail: string; replyTo: string; notice: string }
  }
}

export const adminCopy: Record<Locale, AdminCopy> = {
  fr: {
    brand:'OMARS',admin:'ADMINISTRATION',dashboard:'Tableau de bord',logout:'Déconnexion',backToSite:'Retour au site',
    collections:{courses:'Cours',stories:'Parcours étudiants',team:'Équipe',testimonials:'Témoignages',blog:'Articles'},messages:'Messages',media:'Médiathèque',settings:'Paramètres',settingsNotice:'Ces réglages sont enregistrés dans ce navigateur uniquement — aucune donnée n’est envoyée à un serveur.',
    login:{title:'Espace d’administration',subtitle:'Connectez-vous pour gérer le contenu de démonstration.',email:'Adresse e-mail',password:'Mot de passe',remember:'Rester connecté sur cet appareil',submit:'Se connecter',invalid:'Identifiants incorrects.',demo:'Accès de démonstration local — non sécurisé pour la production.',demoBadge:'Accès de démonstration local',demoCredentials:'Identifiants de démonstration',demoEmail:'E-mail',demoPassword:'Mot de passe',demoDisabled:'L’administration de démonstration est désactivée dans cette version. Activez VITE_DEMO_ADMIN pour le développement local.'},
    dashboardTitle:'Bonjour, bienvenue.',dashboardIntro:'Vue d’ensemble du contenu local de démonstration.',stats:{courses:'Cours',posts:'Articles',team:'Membres de l’équipe',messages:'Messages reçus'},quickActions:'Actions rapides',recentActivity:'Activité récente',emptyActivity:'Les modifications effectuées ici apparaîtront dans cette liste.',analyticsTitle:'Analytique du site',analyticsNote:'Les statistiques réelles apparaîtront lorsqu’une source d’analytique sera connectée.',analyticsSample:'Exemple de visites sur 7 jours · données de démonstration',pending:'À vérifier',
    manager:{search:'Rechercher',create:'Ajouter',edit:'Modifier',delete:'Supprimer',save:'Enregistrer',cancel:'Annuler',title:'Titre ou nom',label:'Catégorie, niveau ou rôle',summary:'Résumé',body:'Description',image:'URL de l’image',imageAlt:'Texte alternatif de l’image',status:'Publication',rating:'Note sur 5',language:'Langue du contenu',published:'Publié',draft:'Brouillon',empty:'Aucun élément pour le moment. Ajoutez le premier contenu.',confirmDelete:'Supprimer cet élément ?',created:'Créé',updated:'Modifié',removed:'Supprimé',missingTranslations:'Renseignez le titre, le résumé et le texte en français, anglais et arabe avant la publication.',requiredFields:'Ajoutez au moins un titre et un texte descriptif avant de publier.',slugTaken:'Cette adresse d’article est déjà utilisée.',close:'Fermer'},
    messageManager:{title:'Messages reçus',intro:'Messages stockés localement sur cet appareil.',empty:'Aucun message pour le moment.',name:'Nom',email:'E-mail',subject:'Objet',date:'Reçu le',unread:'Non lu',read:'Lu',markRead:'Marquer comme lu',delete:'Supprimer',demo:'Démo locale : ces messages ne sont pas transmis au centre.'},
    editor:{bold:'Gras',italic:'Italique',bulletList:'Liste à puces',orderedList:'Liste numérotée',quote:'Citation'},
    wizard:{text:'Texte',mediaStatus:'Image et publication',image:'Image',content:'Contenu',publish:'Publication',storage:'Classement',next:'Suivant',back:'Retour',invalidUrl:'Indiquez un lien d’image complet commençant par https://.',intro:'Complétez chaque étape, puis enregistrez.'},
    subscribers:{title:'Abonnés à la lettre d’information',intro:'Adresses e-mail collectées par le formulaire du blog, stockées localement sur cet appareil.',empty:'Aucun abonné pour le moment.',count:'Abonnés'},
    mediaLibrary:{title:'Médiathèque',intro:'Images du site, stockées localement. Copiez une URL pour l’utiliser dans un contenu.',search:'Rechercher',allFolders:'Tous les dossiers',add:'Ajouter une image',url:'URL de l’image',alt:'Texte alternatif',folder:'Dossier',newFolder:'Nouveau dossier…',save:'Enregistrer',cancel:'Annuler',edit:'Modifier',delete:'Supprimer',copyUrl:'Copier l’URL',copied:'URL copiée.',copyFailed:'Impossible de copier l’URL.',empty:'Aucune image. Ajoutez la première.'},
    landing:{title:'Contenu de l’accueil',intro:'Chaque champ rempli remplace le texte publié, immédiatement. Videz un champ pour retrouver le texte d’origine.',notice:'Enregistré dans ce navigateur uniquement — rien n’est envoyé à un serveur.',language:'Langue du contenu',modified:'Modifié',reset:'Texte d’origine',resetSection:'Réinitialiser la section',edited:'champ(s) modifié(s)',fields:'champs',preview:'Ouvrir l’accueil',chooseImage:'Choisir dans la médiathèque',useImage:'Utiliser cette image',invalidUrl:'Indiquez un lien d’image complet commençant par https://.',revert:'Réinitialiser',library:'Médiathèque',
      sections:{hero:'Hero — carrousel',facts:'Repères',about:'À propos',showcase:'L’école en images',programs:'Ce que propose l’école',why:'Pourquoi l’école',journey:'Votre parcours',testimonials:'Avis des apprenants',visit:'Nous rendre visite',faq:'Questions fréquentes',cta:'Appel final',nav:'Navigation',footer:'Pied de page',drawer:'Tiroir de contact'},
      roles:{title:'Titre',titleLead:'Début du titre',titleAccent:'Fin du titre',subtitle:'Sous-titre',body:'Texte',intro:'Introduction',listTitle:'Titre de la liste',cta:'Intitulé du bouton',ctaTarget:'Destination du bouton',tag:'Étiquette',note:'Note',label:'Libellé',linkLabel:'Lien',value:'Valeur',alt:'Texte alternatif',image:'Image',question:'Question',answer:'Réponse',aria:'Libellé accessible',badge:'Badge',stepLabel:'Mot « étape »'}},
    siteSettings:{
      tabs:{general:'Général',seo:'SEO',theme:'Thème',languages:'Langues',users:'Utilisateurs',email:'E-mail'},
      intro:'Réglages du site, appliqués immédiatement aux pages publiques et à cette console.',save:'Enregistrer',saved:'Réglages enregistrés sur cet appareil.',reset:'Réinitialiser',
      general:{siteName:'Nom du site',city:'Ville',phoneDisplay:'Téléphone affiché',phoneHref:'Lien téléphone (tel:…)',address:'Adresse',mapsQuery:'Lien Google Maps',instagramUrl:'URL Instagram',instagramHandle:'Pseudo Instagram',contactEmail:'E-mail de contact'},
      seo:{defaultTitle:'Titre par défaut',defaultDescription:'Description par défaut',keywords:'Mots-clés',routeTitle:'Titre de la page',routeDescription:'Description de la page',articlesNote:'Les articles de blog utilisent leur propre titre et résumé.'},
      theme:{primary:'Couleur principale',accent:'Couleur d’accent',radius:'Arrondi des cartes (px)',clear:'Restaurer le thème par défaut',invalidColor:'Saisissez une couleur CSS valide (ex. #8a6508).'},
      languages:{enabled:'Langues activées',default:'Langue par défaut',console:'Langue de la console',consoleNote:'Appliquée immédiatement à cette interface uniquement. Elle ne change pas la langue du site public.'},
      users:{title:'Compte de démonstration',demoAccount:'Compte local',email:'E-mail',role:'Rôle',adminRole:'Administrateur',notice:'La gestion multi-utilisateurs nécessite une authentification côté serveur.'},
      email:{smtpHost:'Serveur SMTP',smtpPort:'Port SMTP',smtpUser:'Utilisateur SMTP',fromEmail:'E-mail expéditeur',replyTo:'Répondre à',notice:'Démo locale : aucun e-mail n’est envoyé.'},
    },
  },
  en: {
    brand:'OMARS',admin:'ADMIN',dashboard:'Dashboard',logout:'Sign out',backToSite:'Back to site',
    collections:{courses:'Courses',stories:'Student stories',team:'Team',testimonials:'Testimonials',blog:'Blog posts'},messages:'Messages',media:'Media',settings:'Settings',settingsNotice:'These settings are saved in this browser only — nothing is sent to a server.',
    login:{title:'Admin workspace',subtitle:'Sign in to manage demo content.',email:'Email address',password:'Password',remember:'Keep me signed in on this device',submit:'Sign in',invalid:'Email or password is incorrect.',demo:'Local demo access — not secure for production.',demoBadge:'Local demo access',demoCredentials:'Demo sign-in details',demoEmail:'Email',demoPassword:'Password',demoDisabled:'Demo admin is disabled in this build. Enable VITE_DEMO_ADMIN for local development.'},
    dashboardTitle:'Welcome back.',dashboardIntro:'Overview of locally stored demo content.',stats:{courses:'Courses',posts:'Blog posts',team:'Team members',messages:'Messages'},quickActions:'Quick actions',recentActivity:'Recent activity',emptyActivity:'Changes made here will appear in this list.',analyticsTitle:'Site analytics',analyticsNote:'Live analytics will appear when a tracking source is connected.',analyticsSample:'7-day visit sample · demo data',pending:'Needs review',
    manager:{search:'Search',create:'Add new',edit:'Edit',delete:'Delete',save:'Save changes',cancel:'Cancel',title:'Title or name',label:'Category, level, or role',summary:'Summary',body:'Description',image:'Image URL',imageAlt:'Image alt text',status:'Publication status',rating:'Rating out of 5',language:'Content language',published:'Published',draft:'Draft',empty:'No items yet. Add the first piece of content.',confirmDelete:'Delete this item?',created:'Created',updated:'Updated',removed:'Deleted',missingTranslations:'Add a title, summary, and article text in French, English, and Arabic before publishing.',requiredFields:'Add at least a title and descriptive copy before publishing.',slugTaken:'That article URL is already in use.',close:'Close'},
    messageManager:{title:'Inbox',intro:'Messages stored locally on this device.',empty:'No messages yet.',name:'Name',email:'Email',subject:'Subject',date:'Received',unread:'Unread',read:'Read',markRead:'Mark as read',delete:'Delete',demo:'Local demo: these messages are not sent to the school.'},
    editor:{bold:'Bold',italic:'Italic',bulletList:'Bulleted list',orderedList:'Numbered list',quote:'Quote'},
    wizard:{text:'Text',mediaStatus:'Image and publication',image:'Image',content:'Content',publish:'Publishing',storage:'Storage',next:'Next',back:'Back',invalidUrl:'Use a complete image link starting with https://.',intro:'Fill in each step, then save.'},
    subscribers:{title:'Newsletter subscribers',intro:'Email addresses collected by the blog form and stored locally on this device.',empty:'No subscribers yet.',count:'Subscribers'},
    mediaLibrary:{title:'Media library',intro:'Site images, stored locally. Copy a URL to use it in content.',search:'Search',allFolders:'All folders',add:'Add image',url:'Image URL',alt:'Alt text',folder:'Folder',newFolder:'New folder…',save:'Save',cancel:'Cancel',edit:'Edit',delete:'Delete',copyUrl:'Copy URL',copied:'URL copied.',copyFailed:'Could not copy the URL.',empty:'No images yet. Add the first one.'},
    landing:{title:'Home page content',intro:'Any field you fill replaces the published text right away. Clear a field to bring the original wording back.',notice:'Saved in this browser only — nothing is sent to a server.',language:'Content language',modified:'Edited',reset:'Original text',resetSection:'Reset this section',edited:'field(s) edited',fields:'fields',preview:'Open home page',chooseImage:'Choose from the media library',useImage:'Use this image',invalidUrl:'Use a complete image link starting with https://.',revert:'Reset',library:'Media library',
      sections:{hero:'Hero carousel',facts:'Key facts',about:'About',showcase:'The school in pictures',programs:'What the school offers',why:'Why the school',journey:'Your journey',testimonials:'Learner reviews',visit:'Visit us',faq:'Frequently asked questions',cta:'Final call to action',nav:'Navigation',footer:'Footer',drawer:'Contact drawer'},
      roles:{title:'Title',titleLead:'Headline start',titleAccent:'Headline accent',subtitle:'Subtitle',body:'Text',intro:'Intro',listTitle:'List title',cta:'Button label',ctaTarget:'Button destination',tag:'Tag',note:'Note',label:'Label',linkLabel:'Link',value:'Value',alt:'Alt text',image:'Image',question:'Question',answer:'Answer',aria:'Accessible name',badge:'Badge',stepLabel:'“Step” word'}},
    siteSettings:{
      tabs:{general:'General',seo:'SEO',theme:'Theme',languages:'Languages',users:'Users',email:'Email'},
      intro:'Site settings, applied immediately to the public pages and to this console.',save:'Save',saved:'Settings saved on this device.',reset:'Reset',
      general:{siteName:'Site name',city:'City',phoneDisplay:'Displayed phone',phoneHref:'Phone link (tel:…)',address:'Address',mapsQuery:'Google Maps link',instagramUrl:'Instagram URL',instagramHandle:'Instagram handle',contactEmail:'Contact email'},
      seo:{defaultTitle:'Default title',defaultDescription:'Default description',keywords:'Keywords',routeTitle:'Page title',routeDescription:'Page description',articlesNote:'Blog articles use their own title and excerpt.'},
      theme:{primary:'Primary color',accent:'Accent color',radius:'Card radius (px)',clear:'Restore default theme',invalidColor:'Enter a valid CSS color (e.g. #8a6508).'},
      languages:{enabled:'Enabled languages',default:'Default language',console:'Console language',consoleNote:'Applies to this interface at once. It does not change the visitor site’s language.'},
      users:{title:'Demo account',demoAccount:'Local account',email:'Email',role:'Role',adminRole:'Administrator',notice:'Multi-user management needs server-side authentication.'},
      email:{smtpHost:'SMTP host',smtpPort:'SMTP port',smtpUser:'SMTP user',fromEmail:'From email',replyTo:'Reply to',notice:'Local demo: no email is sent.'},
    },
  },
  ar: {
    brand:'أومارز',admin:'الإدارة',dashboard:'لوحة التحكم',logout:'تسجيل الخروج',backToSite:'العودة إلى الموقع',
    collections:{courses:'الدورات',stories:'قصص الطلاب',team:'الفريق',testimonials:'الشهادات',blog:'مقالات المدونة'},messages:'الرسائل',media:'الوسائط',settings:'الإعدادات',settingsNotice:'تُحفظ هذه الإعدادات في هذا المتصفح فقط — لا يُرسَل أي شيء إلى خادم.',
    login:{title:'مساحة الإدارة',subtitle:'سجل الدخول لإدارة محتوى النسخة التجريبية.',email:'البريد الإلكتروني',password:'كلمة المرور',remember:'البقاء مسجلاً على هذا الجهاز',submit:'تسجيل الدخول',invalid:'البريد الإلكتروني أو كلمة المرور غير صحيحة.',demo:'دخول تجريبي محلي — غير آمن للاستخدام الفعلي.',demoBadge:'دخول تجريبي محلي',demoCredentials:'بيانات الدخول التجريبية',demoEmail:'البريد الإلكتروني',demoPassword:'كلمة المرور',demoDisabled:'تم تعطيل الإدارة التجريبية في هذه النسخة. فعّل VITE_DEMO_ADMIN للتطوير المحلي.'},
    dashboardTitle:'مرحباً بعودتك.',dashboardIntro:'نظرة عامة على محتوى النسخة التجريبية المحفوظ محلياً.',stats:{courses:'الدورات',posts:'مقالات المدونة',team:'أعضاء الفريق',messages:'الرسائل'},quickActions:'إجراءات سريعة',recentActivity:'النشاط الأخير',emptyActivity:'ستظهر التغييرات التي تجريها هنا في هذه القائمة.',analyticsTitle:'تحليلات الموقع',analyticsNote:'ستظهر الإحصاءات الفعلية بعد ربط مصدر للتحليلات.',analyticsSample:'عينة زيارات لمدة 7 أيام · بيانات تجريبية',pending:'بحاجة إلى مراجعة',
    manager:{search:'بحث',create:'إضافة',edit:'تعديل',delete:'حذف',save:'حفظ التغييرات',cancel:'إلغاء',title:'العنوان أو الاسم',label:'الفئة أو المستوى أو الدور',summary:'ملخص',body:'الوصف',image:'رابط الصورة',imageAlt:'النص البديل للصورة',status:'حالة النشر',rating:'التقييم من 5',language:'لغة المحتوى',published:'منشور',draft:'مسودة',empty:'لا توجد عناصر بعد. أضف أول محتوى.',confirmDelete:'هل تريد حذف هذا العنصر؟',created:'أُنشئ',updated:'عُدّل',removed:'حُذف',missingTranslations:'أضف العنوان والملخص ونص المقال بالفرنسية والإنجليزية والعربية قبل النشر.',requiredFields:'أضف عنواناً ونصاً وصفياً على الأقل قبل النشر.',slugTaken:'رابط هذا المقال مستخدم بالفعل.',close:'إغلاق'},
    messageManager:{title:'صندوق الرسائل',intro:'رسائل محفوظة محلياً على هذا الجهاز.',empty:'لا توجد رسائل بعد.',name:'الاسم',email:'البريد الإلكتروني',subject:'الموضوع',date:'تاريخ الاستلام',unread:'غير مقروءة',read:'مقروءة',markRead:'تحديد كمقروءة',delete:'حذف',demo:'نسخة تجريبية محلية: لا يتم إرسال هذه الرسائل إلى المدرسة.'},
    editor:{bold:'غامق',italic:'مائل',bulletList:'قائمة نقطية',orderedList:'قائمة مرقمة',quote:'اقتباس'},
    wizard:{text:'النص',mediaStatus:'الصورة والنشر',image:'الصورة',content:'المحتوى',publish:'النشر',storage:'التصنيف',next:'التالي',back:'رجوع',invalidUrl:'استخدم رابط صورة كاملاً يبدأ بـ https://.',intro:'أكمل كل خطوة ثم احفظ.'},
    subscribers:{title:'المشتركون في النشرة البريدية',intro:'عناوين بريد إلكتروني جُمعت من خلال نموذج المدونة ومحفوظة محلياً على هذا الجهاز.',empty:'لا يوجد مشتركون بعد.',count:'المشتركون'},
    mediaLibrary:{title:'مكتبة الوسائط',intro:'صور الموقع محفوظة محلياً. انسخ رابطاً لاستخدامه في المحتوى.',search:'بحث',allFolders:'كل المجلدات',add:'إضافة صورة',url:'رابط الصورة',alt:'النص البديل',folder:'المجلد',newFolder:'مجلد جديد…',save:'حفظ',cancel:'إلغاء',edit:'تعديل',delete:'حذف',copyUrl:'نسخ الرابط',copied:'تم نسخ الرابط.',copyFailed:'تعذر نسخ الرابط.',empty:'لا توجد صور بعد. أضف الأولى.'},
    landing:{title:'محتوى الصفحة الرئيسية',intro:'أي حقل تملؤه يستبدل النص المنشور فوراً. أفرغ الحقل للعودة إلى النص الأصلي.',notice:'يُحفظ في هذا المتصفح فقط — لا يُرسل أي شيء إلى خادم.',language:'لغة المحتوى',modified:'معدّل',reset:'النص الأصلي',resetSection:'إعادة تعيين هذا القسم',edited:'حقل/حقول معدّلة',fields:'حقول',preview:'افتح الصفحة الرئيسية',chooseImage:'اختر من مكتبة الوسائط',useImage:'استخدام هذه الصورة',invalidUrl:'استخدم رابط صورة كاملاً يبدأ بـ https://.',revert:'إعادة تعيين',library:'مكتبة الوسائط',
      sections:{hero:'الواجهة الرئيسية',facts:'المعالم',about:'عن المدرسة',showcase:'المدرسة بالصور',programs:'ما تقدمه المدرسة',why:'لماذا المدرسة',journey:'رحلتك',testimonials:'آراء الطلاب',visit:'زيارة المركز',faq:'الأسئلة الشائعة',cta:'الدعوة الأخيرة',nav:'التنقل',footer:'تذييل الصفحة',drawer:'درج التواصل'},
      roles:{title:'العنوان',titleLead:'بداية العنوان',titleAccent:'جزء التمييز من العنوان',subtitle:'العنوان الفرعي',body:'النص',intro:'المقدمة',listTitle:'عنوان القائمة',cta:'نص الزر',ctaTarget:'وجهة الزر',tag:'الوسم',note:'ملاحظة',label:'التسمية',linkLabel:'الرابط',value:'القيمة',alt:'النص البديل',image:'الصورة',question:'السؤال',answer:'الإجابة',aria:'الاسم الوصفي',badge:'الشارة',stepLabel:'كلمة «خطوة»'}},
    siteSettings:{
      tabs:{general:'عام',seo:'تحسين الظهور',theme:'المظهر',languages:'اللغات',users:'المستخدمون',email:'البريد'},
      intro:'إعدادات الموقع، تُطبق فوراً على الصفحات العامة وعلى هذه اللوحة.',save:'حفظ',saved:'تم حفظ الإعدادات على هذا الجهاز.',reset:'إعادة تعيين',
      general:{siteName:'اسم الموقع',city:'المدينة',phoneDisplay:'الهاتف المعروض',phoneHref:'رابط الهاتف (tel:…)',address:'العنوان',mapsQuery:'رابط خرائط جوجل',instagramUrl:'رابط إنستغرام',instagramHandle:'اسم إنستغرام',contactEmail:'بريد التواصل'},
      seo:{defaultTitle:'العنوان الافتراضي',defaultDescription:'الوصف الافتراضي',keywords:'الكلمات المفتاحية',routeTitle:'عنوان الصفحة',routeDescription:'وصف الصفحة',articlesNote:'تستخدم مقالات المدونة عنوانها وملخصها الخاص.'},
      theme:{primary:'اللون الرئيسي',accent:'لون التمييز',radius:'انحناء البطاقات (بكسل)',clear:'استعادة المظهر الافتراضي',invalidColor:'أدخل لون CSS صالحاً (مثال: #8a6508).'},
      languages:{enabled:'اللغات المفعّلة',default:'اللغة الافتراضية',console:'لغة لوحة التحكم',consoleNote:'تُطبق فوراً على هذه الواجهة فقط، ولا تغيّر لغة الموقع العام.'},
      users:{title:'الحساب التجريبي',demoAccount:'حساب محلي',email:'البريد الإلكتروني',role:'الدور',adminRole:'مدير',notice:'تتطلب إدارة المستخدمين مصادقة من الخادم.'},
      email:{smtpHost:'خادم SMTP',smtpPort:'منفذ SMTP',smtpUser:'مستخدم SMTP',fromEmail:'البريد المرسل',replyTo:'الرد إلى',notice:'نسخة تجريبية محلية: لا يتم إرسال أي بريد.'},
    },
  },
}

export function getAdminCopy(language: string): AdminCopy {
  return adminCopy[(language.split('-')[0] as Locale)] ?? adminCopy.fr
}
