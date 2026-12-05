// Routes without the language prefix; I18nProvider's path() adds /ar or /en.
export const CLIENT_TABS = [
  { route: '/', icon: 'fa-house', label: 'nav.home' },
  { route: '/brief', icon: 'fa-wand-magic-sparkles', label: 'nav.brief' },
  { route: '/project', icon: 'fa-comments', label: 'nav.project', badge: 'nav.active' },
];

export const DESIGNER_TABS = [
  { route: '/designer', icon: 'fa-layer-group', label: 'nav.jobs' },
  { route: '/designer/wallet', icon: 'fa-wallet', label: 'nav.wallet' },
  { route: '/designer/join', icon: 'fa-user-check', label: 'nav.join' },
];

export const modeFromRoute = (route) => (route.startsWith('/designer') ? 'designer' : 'client');
