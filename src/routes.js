// Single source of truth for URLs. Each mode has its own set of tabs.
export const CLIENT_TABS = [
  { view: 'home', path: '/', icon: 'fa-house', label: 'الرئيسية والباقات' },
  { view: 'brief', path: '/brief', icon: 'fa-wand-magic-sparkles', label: 'اطلب خدمة (Smart Brief)' },
  { view: 'project', path: '/project', icon: 'fa-comments', label: 'غرفة المشروع', badge: 'نشط' },
];

export const DESIGNER_TABS = [
  { view: 'jobs', path: '/designer', icon: 'fa-layer-group', label: 'لوحة الطلبات المتاحة' },
  { view: 'wallet', path: '/designer/wallet', icon: 'fa-wallet', label: 'المحفظة والأرباح' },
  { view: 'onboarding', path: '/designer/join', icon: 'fa-user-check', label: 'انضم كمقدم خدمة' },
];

export const modeFromPath = (pathname) => (pathname.startsWith('/designer') ? 'designer' : 'client');
