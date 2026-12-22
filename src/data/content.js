// Language-independent data (ids, prices, icons, styling).
// All human-readable text lives in src/i18n/{ar,en}.js under the same ids.

export const SITE_URL = 'https://idea-square.com';

// tools: the six tools that float around the service in the home showcase.
export const SERVICES = [
  {
    id: 'reels',
    tools: ['fa-scissors', 'fa-closed-captioning', 'fa-music', 'fa-wand-magic-sparkles', 'fa-film', 'fa-volume-high'],
    icon: 'fa-clapperboard',
    tint: 'from-violet-deep to-violet',
  },
  {
    id: 'social',
    tools: ['fa-heart', 'fa-comment', 'fa-hashtag', 'fa-share-nodes', 'fa-chart-simple', 'fa-bullhorn'],
    icon: 'fa-images',
    tint: 'from-violet to-violet-pink',
  },
  {
    id: 'logo',
    tools: ['fa-pen-nib', 'fa-palette', 'fa-font', 'fa-shapes', 'fa-swatchbook', 'fa-bezier-curve'],
    icon: 'fa-bezier-curve',
    tint: 'from-violet-pink to-violet-light',
  },
  {
    id: 'motion',
    tools: ['fa-play', 'fa-wave-square', 'fa-layer-group', 'fa-bolt', 'fa-clapperboard', 'fa-sliders'],
    icon: 'fa-film',
    tint: 'from-violet-deep to-violet-pink',
  },
];

export const DEFAULT_PRICES = { reels: 4500, social: 4000, logo: 6000, motion: 5500 };

export const PACKAGES = [
  { id: 'starterReels', price: 4500, service: 'reels' },
  { id: 'social', price: 4000, service: 'social' },
  { id: 'brand', price: 8500, service: 'social', featured: true, perMonth: true },
  { id: 'identity', price: 6000, service: 'logo' },
];

export const HIGHLIGHTS = [
  { id: 'escrow', value: 100 },
  { id: 'revisions', value: 2 },
  { id: 'express', value: 48 },
  { id: 'services', value: 4 },
];

export const INDUSTRIES = ['fashion', 'food', 'clinics', 'realEstate', 'tech', 'other'];

export const AUDIENCES = ['youth', 'families', 'b2b', 'women', 'luxury'];
export const DEFAULT_AUDIENCES = ['youth', 'women'];

export const MOODS = [
  { id: 'minimal', tile: 'Minimalist', gradient: 'from-slate-800 to-slate-500' },
  { id: 'luxury', tile: 'Luxury', gradient: 'from-amber-600 to-yellow-300' },
  { id: 'vibrant', tile: 'Vibrant', gradient: 'from-pink-500 to-orange-400' },
  { id: 'corporate', tile: 'Corporate', gradient: 'from-slate-900 to-blue-600' },
  { id: 'bold', tile: 'Bold', gradient: 'from-purple-700 to-indigo-500' },
  { id: 'organic', tile: 'Organic', gradient: 'from-emerald-700 to-lime-400' },
];

// Step-2 chip groups per service; `selected` are the defaults.
export const DETAIL_GROUPS = {
  video: [{ key: 'duration', layout: 'grid', options: ['short', 'medium', 'long'], selected: ['short'] }],
  social: [{ key: 'count', layout: 'grid', options: ['five', 'tenPlus', 'fifteen'], selected: ['tenPlus'] }],
  logo: [
    { key: 'logoType', layout: 'grid', options: ['combo', 'word', 'mono'], selected: ['combo'] },
    { key: 'personality', layout: 'pills', options: ['modern', 'luxury', 'fun', 'simple'], selected: ['modern'] },
  ],
};

export const detailGroupKey = (service) =>
  service === 'reels' || service === 'motion' ? 'video' : service === 'social' ? 'social' : 'logo';

export const defaultDetailsFor = (service) =>
  Object.fromEntries(DETAIL_GROUPS[detailGroupKey(service)].map((g) => [g.key, [...g.selected]]));

export const PAYMENT_METHODS = [
  { id: 'instapay', icon: 'fa-bolt', highlight: true },
  { id: 'wallet', icon: 'fa-mobile-screen-button' },
  { id: 'card', icon: 'fa-credit-card' },
];

export const EXPRESS_FEE = 500;
export const SOURCE_FILES_FEE = 600;
export const MAX_REVISIONS = 2;
export const PROJECT_ID = 'IDS-1042';

export const INITIAL_JOBS = [
  { id: 'IDS-1051', type: 'reels', payout: 3200, hasVoice: true },
  { id: 'IDS-1052', type: 'social', payout: 2800, hasVoice: false },
  { id: 'IDS-1053', type: 'logo', payout: 4200, hasVoice: true },
  { id: 'IDS-1054', type: 'reels', payout: 1800, hasVoice: true, urgent: true },
];

export const JOB_FILTERS = ['all', 'reels', 'social', 'logo'];

export const INITIAL_TRANSACTIONS = [
  { id: 't1', kind: 'earning', ref: 'IDS-1038', item: 'reels', date: '2026-11-28', amount: 3200, status: 'completed' },
  { id: 't2', kind: 'withdrawal', method: 'instapay', date: '2026-11-20', amount: -5000, status: 'transferred' },
  { id: 't3', kind: 'earning', ref: 'IDS-1041', item: 'ad', date: '2026-12-01', amount: 3200, status: 'escrow' },
];

export const TX_STATUS_STYLES = {
  completed: 'bg-violet/10 text-violet border-violet/25',
  transferred: 'bg-white/5 text-mist border-white/10',
  escrow: 'bg-amber-400/10 text-amber-300 border-amber-400/25',
  pending: 'bg-amber-400/10 text-amber-300 border-amber-400/25',
};

export const WITHDRAW_METHODS = ['instapay', 'vodafone'];
