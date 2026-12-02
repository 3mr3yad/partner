// Static content for the platform. Tailwind class names live here as full
// literals so the Tailwind content scanner picks them up.

export const SERVICES = [
  {
    id: 'reels',
    icon: 'fa-clapperboard',
    title: 'مونتاج وريلز',
    shortTitle: 'مونتاج وريلز',
    desc: 'مونتاج احترافي لفيديوهات Reels وTikTok مع كابشن ومؤثرات ترفع التفاعل.',
  },
  {
    id: 'social',
    icon: 'fa-images',
    title: 'تصاميم سوشيال ميديا',
    shortTitle: 'سوشيال ميديا',
    desc: 'بوستات، ستوريز، وكاروسيل مصممة خصيصاً لزيادة المبيعات وهوية صفحتك.',
  },
  {
    id: 'logo',
    icon: 'fa-bezier-curve',
    title: 'هوية بصرية ولوجو',
    shortTitle: 'هوية ولوجو',
    desc: 'تصميم شعار احترافي مع الألوان والخطوط وتطبيقات الهوية لبناء براند قوي.',
  },
  {
    id: 'motion',
    icon: 'fa-film',
    title: 'موشن جرافيك',
    shortTitle: 'موشن جرافيك',
    desc: 'فيديوهات تعريفية وإعلانية متحركة تشرح خدماتك بأسلوب جذاب ومبسط.',
  },
];

export const DEFAULT_PRICES = { reels: 4500, social: 4000, logo: 6000, motion: 5500 };

export const PACKAGES = [
  {
    category: 'مونتاج',
    name: 'باقة ريلز (بداية)',
    price: 4500,
    service: 'reels',
    features: ['4 فيديوهات ريلز احترافية', 'كتابة كابشن ومؤثرات صوتية', 'تعديلان مجانيان لكل فيديو', 'تسليم خلال 3–5 أيام'],
  },
  {
    category: 'سوشيال ميديا',
    name: 'باقة سوشيال ميديا',
    price: 4000,
    service: 'social',
    features: ['10 تصاميم بوستات احترافية', '5 تصاميم ستوري متناسقة', 'تعديلان مجانيان', 'مقاسات جاهزة للنشر'],
  },
  {
    category: 'شاملة شهرياً',
    name: 'باقة البراند المتكاملة',
    price: 8500,
    service: 'social',
    featured: true,
    perMonth: true,
    features: ['8 تصاميم سوشيال ميديا', '4 فيديوهات ريلز مونتاج كامل', 'مدير حساب مخصص للمتابعة', 'أولوية في التنفيذ والتسليم'],
  },
  {
    category: 'تأسيس براند',
    name: 'هوية بصرية أساسية',
    price: 6000,
    service: 'logo',
    features: ['تصميم لوجو (نموذجان للاختيار)', 'باليت ألوان + خطوط البراند', '3 تطبيقات (كارت، غلاف، باكجينج)', 'تعديلان مجانيان'],
  },
];

export const HOW_IT_WORKS = [
  { n: 1, color: 'bg-navy', title: 'املأ نموذج الطلب الذكي', desc: 'اختر تفاصيلك بالضغط أو سجّل رسالة صوتية سريعة تشرح فيها فكرتك بدون كتابة طويلة.' },
  { n: 2, color: 'bg-teal', title: 'دفع آمن وتنفيذ مُدار', desc: 'يُحفظ المبلغ لدينا بنظام Escrow، ويتولى أفضل مصمم مُعتمد التنفيذ داخل غرفة مشروع منظمة.' },
  { n: 3, color: 'bg-navy', title: 'راجع، اعتمد، وحمّل', desc: 'راجع المسودة واطلب تعديلاتك، وعند اعتمادك تُفتح الملفات النهائية بجودة عالية بدون علامة مائية.' },
];

export const INDUSTRIES = ['ملابس وأزياء', 'مطاعم وكافيهات', 'عيادات وتجميل', 'عقارات', 'تقني وتطبيقات', 'أخرى'];

export const AUDIENCES = ['شباب (18–30)', 'عائلات', 'شركات (B2B)', 'سيدات', 'فئة فاخرة'];
export const DEFAULT_AUDIENCES = ['شباب (18–30)', 'سيدات'];

export const MOODS = [
  { en: 'Minimalist', ar: 'بسيط وعصري', gradient: 'from-slate-900 to-slate-700' },
  { en: 'Luxury', ar: 'فخم وكلاسيكي', gradient: 'from-amber-600 to-yellow-400' },
  { en: 'Vibrant', ar: 'مرح ومليء بالألوان', gradient: 'from-pink-500 to-orange-400' },
  { en: 'Corporate', ar: 'رسمي للشركات', gradient: 'from-navy to-teal' },
  { en: 'Bold', ar: 'جريء وشبابي', gradient: 'from-purple-700 to-indigo-500' },
  { en: 'Organic', ar: 'طبيعي وهادئ', gradient: 'from-emerald-700 to-teal-light' },
];

// Step-2 chip groups per service; `selected` are the defaults.
export const SERVICE_DETAIL_GROUPS = {
  video: [
    {
      key: 'duration',
      label: 'مدة الفيديو المطلوبة',
      layout: 'grid',
      options: ['أقل من 30 ثانية', '30 – 60 ثانية', 'أكثر من دقيقة'],
      selected: ['أقل من 30 ثانية'],
    },
  ],
  social: [
    {
      key: 'count',
      label: 'عدد التصاميم المطلوبة',
      layout: 'grid',
      options: ['5 تصاميم', '10 تصاميم + 5 ستوري', '15 تصميم'],
      selected: ['10 تصاميم + 5 ستوري'],
    },
  ],
  logo: [
    {
      key: 'logoType',
      label: 'نوع اللوجو المفضل',
      layout: 'grid',
      options: ['أيقونة + نص', 'نصي فقط (Typographic)', 'حرفي (Monogram)'],
      selected: ['أيقونة + نص'],
    },
    {
      key: 'personality',
      label: 'شخصية البراند',
      layout: 'pills',
      options: ['عصري', 'فخم', 'مرح', 'بسيط'],
      selected: ['عصري'],
    },
  ],
};

export const detailGroupKey = (service) =>
  service === 'reels' || service === 'motion' ? 'video' : service === 'social' ? 'social' : 'logo';

export const defaultDetailsFor = (service) =>
  Object.fromEntries(SERVICE_DETAIL_GROUPS[detailGroupKey(service)].map((g) => [g.key, [...g.selected]]));

export const BRIEF_STEP_TITLES = [
  'الخطوة 1 من 4: الأساسيات ومعلومات البراند',
  'الخطوة 2 من 4: تفاصيل الخدمة المطلوبة',
  'الخطوة 3 من 4: الذوق البصري والرسالة الصوتية',
  'الخطوة 4 من 4: مراجعة التكلفة والدفع الآمن (Escrow)',
];

export const PAYMENT_METHODS = [
  { value: 'instapay', title: 'InstaPay', sub: 'تأكيد فوري بدون رسوم', highlight: true },
  { value: 'wallet', title: 'محفظة إلكترونية', sub: 'فودافون / اتصالات كاش' },
  { value: 'card', title: 'بطاقة بنكية', sub: 'Visa / Mastercard' },
];

export const EXPRESS_FEE = 500;
export const SOURCE_FILES_FEE = 600;

export const INITIAL_JOBS = [
  { id: 'FRM-1051', brand: 'عيادة برايت سمايل', industry: 'عيادات وتجميل', type: 'reels', typeLabel: 'مونتاج وريلز', title: '4 فيديوهات ريلز تعريفية', payout: 3200, deadline: '3 أيام', hasVoice: true },
  { id: 'FRM-1052', brand: 'متجر كايرو كوفي', industry: 'مطاعم وكافيهات', type: 'social', typeLabel: 'سوشيال ميديا', title: '10 بوستات + 5 ستوري', payout: 2800, deadline: '4 أيام', hasVoice: false },
  { id: 'FRM-1053', brand: 'شركة أرك العقارية', industry: 'عقارات', type: 'logo', typeLabel: 'هوية بصرية', title: 'تصميم لوجو وهوية أساسية', payout: 4200, deadline: '5 أيام', hasVoice: true },
  { id: 'FRM-1054', brand: 'براند ستيب للأحذية', industry: 'ملابس وأزياء', type: 'reels', typeLabel: 'مونتاج وريلز', title: 'مونتاج إعلان إطلاق كولكشن', payout: 1800, deadline: '48 ساعة (مستعجل)', hasVoice: true },
];

export const JOB_FILTERS = [
  { id: 'all', label: 'الكل' },
  { id: 'reels', label: 'مونتاج وريلز' },
  { id: 'social', label: 'سوشيال ميديا' },
  { id: 'logo', label: 'هوية بصرية' },
];

export const INITIAL_TRANSACTIONS = [
  { id: 't1', label: 'أرباح مشروع #FRM-1038 (باقة ريلز)', date: '2026-11-28', amount: '+3,200 ج.م', amountClass: 'text-emerald-600', status: 'مكتمل', statusClass: 'bg-emerald-100 text-emerald-700' },
  { id: 't2', label: 'سحب أرباح عبر InstaPay', date: '2026-11-20', amount: '-5,000 ج.م', amountClass: 'text-slate-700', status: 'تم التحويل', statusClass: 'bg-slate-100 text-slate-700' },
  { id: 't3', label: 'أرباح مشروع #FRM-1041 (مونتاج إعلان)', date: '2026-12-01', amount: '+3,200 ج.م', amountClass: 'text-amber-600', status: 'معلق (Escrow)', statusClass: 'bg-amber-100 text-amber-700' },
];

export const INITIAL_MESSAGES = [
  { id: 'm0', sender: 'notice', text: 'تم فتح غرفة المشروع وحجز المبلغ بنظام Escrow بنجاح.' },
  { id: 'm1', sender: 'designer', name: 'أحمد طارق (المونتير)', text: 'أهلاً بك! استلمت الـ Brief والرسالة الصوتية، ورفعت لك المسودة الأولى للمعاينة. منتظر رأيك!' },
];

export const MAX_REVISIONS = 2;
