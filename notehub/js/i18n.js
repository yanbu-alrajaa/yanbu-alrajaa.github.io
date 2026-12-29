// Arabic and English. Arabic is the app's language; English is a translation
// pass over the words on screen, so a string that has no entry simply stays in
// Arabic rather than disappearing.
export const LANGS = [['ar', 'العربية'], ['en', 'English']];

const EN = {
  // bottom bar
  'الرئيسية': 'Home', 'مشاريعي': 'Projects', 'الإشعارات': 'Notifications', 'حسابي': 'Account',
  // login
  'اسم المستخدم': 'Username', 'كلمة المرور': 'Password', 'دخول': 'Sign in',
  'مرحباً بعودتك': 'Welcome back', 'أهلاً بك في NoteHub': 'Good to see you on NoteHub',
  'تذكّرني على هذا الجهاز': 'Remember me on this device',
  'نسيت كلمة المرور؟': 'Forgot your password?',
  'لا يوجد تسجيل ذاتي — الحسابات ينشئها المسؤول ويُسلّمها لك.': 'No self sign-up — the admin creates accounts and hands them to you.',
  'أول تشغيل بدون إنترنت؟': 'First run without a connection?', 'تهيئة الجهاز': 'Set up this device',
  // onboarding
  'التالي': 'Next', 'ابدأ الآن': 'Start now', 'تخطي': 'Skip',
  'كل مشروع في مكانه': 'Every project in its place',
  'شغل الفريق مع بعض': 'The team working together',
  'مفيش حاجة بتضيع': 'Nothing gets lost',
  // home
  'الكل': 'All', 'عرض الكل': 'See all', 'مرحبًا': 'Welcome', 'أهلاً بك في NoteHub': 'Good to see you on NoteHub',
  'البحث في المشاريع والملاحظات…': 'Search projects and notes…', 'الملف الشخصي': 'Profile', 'مشروع جديد': 'New project', 'آخر الملاحظات': 'Latest notes',
  'آخر النشاطات': 'Latest activity', 'ابحث في المشاريع والملاحظات والغرف': 'Search projects, notes and rooms',
  'لا مشروع بعد': 'No projects yet', 'أنشئ أول مشروع وابدأ بملاحظة.': 'Create your first project and start with a note.',
  // project
  'الملاحظات': 'Notes', 'المهام': 'Tasks', 'الملفات': 'Files', 'النقاش': 'Discussion',
  'النشاط': 'Activity', 'الأعضاء': 'Members', 'الإعدادات': 'Settings',
  'ملاحظة جديدة': 'New note', 'اجتماع جديد': 'New meeting', 'مجلد': 'Folder',
  'ملخص المشروع': 'Project summary', 'ما اتفقنا عليه': 'What we agreed', 'ما زال مفتوحاً': 'Still open',
  'تعديل': 'Edit', 'إضافة': 'Add', 'ابحث في ملاحظات المشروع': 'Search this project’s notes',
  'الأحدث': 'Newest', 'الأقدم': 'Oldest', 'الاسم': 'Name',
  'لا ملاحظات بعد': 'No notes yet', 'لا مهام بعد': 'No tasks yet', 'لا ملفات بعد': 'No files yet',
  'لا نشاط بعد': 'No activity yet', 'الغرفة فاضية': 'The room is empty',
  'مهمة': 'Task', 'المسند إليه': 'Assigned to', 'التاريخ': 'Date', 'بدون': 'None',
  'إضافة المهمة': 'Add task', 'إنشاء المهام': 'Create tasks', 'مهام من الفكرة المعتمدة': 'Tasks from the approved idea',
  'الموضوع': 'Topic',
  // editor
  'ملاحظة': 'Note', 'فقرة جديدة': 'New paragraph', 'عريض': 'Bold', 'مائل': 'Italic',
  'تسطير': 'Underline', 'تراجع': 'Undo', 'إعادة': 'Redo', 'اقتباس': 'Quote',
  'عنوان': 'Heading', 'نص عادي': 'Normal text', 'قائمة نقط': 'Bullet list',
  'قائمة مرقمة': 'Numbered list', 'تعديل الفقرة': 'Edit paragraph', 'سجل التعديلات': 'History',
  'مقارنة الإصدارات': 'Compare versions', 'إضافة تعليق': 'Add a comment',
  'نسخ رابط الفقرة': 'Copy paragraph link', 'قفل الفقرة': 'Lock paragraph',
  'فتح الفقرة للتعديل': 'Unlock paragraph', 'مقفولة': 'Locked', 'رد': 'Reply',
  'استعادة إصدار سابق': 'Restore an earlier version',
  // notifications
  'المشاريع': 'Projects', 'التعليقات': 'Comments', 'تحديد الكل كمقروء': 'Mark all as read',
  'اليوم': 'Today', 'أمس': 'Yesterday', 'لا إشعارات': 'No notifications',
  // settings and account
  'المظهر': 'Appearance', 'تلقائي': 'Auto', 'فاتح': 'Light', 'داكن': 'Dark',
  'الأجهزة المتصلة': 'Connected devices', 'البيانات': 'Data', 'الحساب': 'Account',
  'اللغة': 'Language', 'العربية': 'Arabic', 'الإنجليزية': 'English',
  'هذا الجهاز': 'This device', 'إزالة': 'Remove', 'تسجيل الخروج': 'Sign out',
  'لوحة التحكم': 'Control panel', 'إضافة مستخدم': 'Add user', 'السلة': 'Trash',
  'عن التطبيق': 'About', 'النسخة': 'Version', 'التخزين': 'Storage',
  'المزامنة بين الأجهزة': 'Sync between devices', 'إشعارات المشاريع وساعات الهدوء': 'Project notifications and quiet hours',
  'تغيير كلمة المرور': 'Change password', 'تحديث البيانات من الخادم': 'Refresh from the server',
  // generic
  'حفظ': 'Save', 'حفظ التعديلات': 'Save changes', 'إلغاء': 'Cancel', 'تمام': 'OK',
  'رجوع': 'Back', 'بحث': 'Search', 'لا نتائج': 'No results', 'مشروع': 'Project',
  'الملف الشخصي': 'Profile', 'المسؤول': 'Admin', 'عضو': 'Member', 'أعضاء': 'members',
  'ملاحظة': 'note', 'مهمة مفتوحة': 'open tasks', 'بدون إسناد': 'Not assigned',
  // greetings and the language card
  'سهرة موفقة': 'Good evening', 'صباح الخير': 'Good morning',
  'نهارك سعيد': 'Good afternoon', 'مساء الخير': 'Good evening',
  'العربية هي اللغة الأساسية، والإنجليزية تغطي شاشات التطبيق.':
    'Arabic is the app\u2019s language. English translates the app\u2019s screens.',
};

const PREFIX = [
  ['المسؤول: ', 'Admin: '], ['آخر تعديل: ', 'Last edited: '], ['بواسطة ', 'by '],
  ['مسند إلى: ', 'Assigned to: '], ['مجلد: ', 'Folder: '],
];
const COUNT = { 'ملاحظة': 'notes', 'مهمة': 'tasks', 'عضو': 'member', 'أعضاء': 'members', 'ملف': 'files', 'تعليق': 'comments' };

let lang = 'ar';
export function currentLang() { return lang; }
export function setLang(l) {
  lang = LANGS.some(([k]) => k === l) ? l : 'ar';
  localStorage.setItem('nh.lang', lang);
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  html.dataset.lang = lang;
}
// One word or phrase, translated. For text the render builds (greetings, counts)
// that the on-screen walker cannot match as a whole.
export function t(s) { return lang === 'en' ? (EN[s] || s) : s; }
export function initLang() { setLang(localStorage.getItem('nh.lang') || 'ar'); }

// Translate what is on screen. Called after every render, so a screen built
// later is translated too. Arabic is the source text, English the target.
export function translate(root) {
  if (!root || lang === 'ar') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const raw = node.nodeValue;
    const text = raw.trim();
    if (!text) continue;
    let hit = EN[text];
    if (!hit) {
      // Text the render builds around a value: "المسؤول: بيتر", "0 ملاحظة".
      for (const [ar, en] of PREFIX) {
        if (text.startsWith(ar)) { hit = en + text.slice(ar.length); break; }
      }
    }
    if (!hit) {
      const m = text.match(/^(\d+)\s*(ملاحظة|مهمة|عضو|أعضاء|ملف|تعليق)$/);
      if (m) hit = m[1] + ' ' + (COUNT[m[2]] || m[2]);
    }
    if (hit) node.nodeValue = raw.replace(text, hit);
  }
  root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
    for (const attr of ['placeholder', 'title', 'aria-label']) {
      const v = el.getAttribute(attr);
      if (v && EN[v.trim()]) el.setAttribute(attr, EN[v.trim()]);
    }
  });
}
