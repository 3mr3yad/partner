import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_AUDIENCES,
  DEFAULT_PRICES,
  EXPRESS_FEE,
  INITIAL_JOBS,
  INITIAL_TRANSACTIONS,
  MAX_REVISIONS,
  SOURCE_FILES_FEE,
  defaultDetailsFor,
} from '../data/content';
import { useI18n } from '../i18n/I18nProvider';

/*
 * App state stores ids and translation keys, never display text,
 * so switching language re-renders everything in the new language.
 */

const AppStoreContext = createContext(null);

let uid = 0;
const nextId = (prefix) => `${prefix}-${Date.now()}-${++uid}`;
const toggleInList = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

const initialBrief = () => ({
  step: 1,
  direction: 1, // 1 = forward, -1 = back (drives the slide animation)
  service: 'reels',
  basePrice: 4500,
  packageId: 'starterReels',
  showPackageBadge: false,
  brandName: null, // null = show the localized default brand
  industry: 'fashion',
  audiences: [...DEFAULT_AUDIENCES],
  details: defaultDetailsFor('reels'),
  footage: 'ready',
  rawLink: '',
  copywriting: true,
  colorsNote: '',
  moods: [],
  refLink: '',
  voice: { status: 'idle', seconds: 0 }, // idle | recording | saved | deleted
  delivery: 'normal',
  sourceFiles: false,
  payment: 'instapay',
});

const INITIAL_MESSAGES = [
  { id: 'm0', sender: 'notice', key: 'project.openedNotice' },
  { id: 'm1', sender: 'designer', key: 'project.designerGreeting' },
];

export function AppStoreProvider({ children }) {
  const { t, money } = useI18n();

  // ==================== TOASTS ====================
  const [toasts, setToasts] = useState([]);
  const dismissToast = useCallback((id) => setToasts((ts) => ts.filter((x) => x.id !== id)), []);
  const showToast = useCallback(
    (message, type = 'info') => {
      const id = nextId('toast');
      setToasts((ts) => [...ts.slice(-3), { id, message, type }]);
      setTimeout(() => dismissToast(id), 3400);
    },
    [dismissToast]
  );

  // ==================== SMART BRIEF ====================
  const [brief, setBrief] = useState(initialBrief);
  const patchBrief = useCallback(
    (patch) => setBrief((b) => ({ ...b, ...(typeof patch === 'function' ? patch(b) : patch) })),
    []
  );

  const setBriefService = useCallback((service) => patchBrief({ service, details: defaultDetailsFor(service) }), [patchBrief]);

  const startBriefWithService = useCallback(
    (service) =>
      patchBrief({
        packageId: null,
        basePrice: DEFAULT_PRICES[service] || 4500,
        showPackageBadge: false,
        service,
        details: defaultDetailsFor(service),
        step: 1,
        direction: 1,
      }),
    [patchBrief]
  );

  const selectPackage = useCallback(
    (pkg) =>
      patchBrief({
        packageId: pkg.id,
        basePrice: pkg.price,
        showPackageBadge: true,
        service: pkg.service,
        details: defaultDetailsFor(pkg.service),
        step: 1,
        direction: 1,
      }),
    [patchBrief]
  );

  const changeBriefStep = useCallback(
    (delta) => patchBrief((b) => ({ step: Math.min(4, Math.max(1, b.step + delta)), direction: delta })),
    [patchBrief]
  );

  const toggleAudience = useCallback((a) => patchBrief((b) => ({ audiences: toggleInList(b.audiences, a) })), [patchBrief]);

  const toggleDetail = useCallback(
    (groupKey, option) => patchBrief((b) => ({ details: { ...b.details, [groupKey]: toggleInList(b.details[groupKey] || [], option) } })),
    [patchBrief]
  );

  const toggleMood = useCallback(
    (mood) => {
      if (!brief.moods.includes(mood) && brief.moods.length >= 2) {
        showToast(t('brief.maxMoods'), 'info');
        return;
      }
      patchBrief((b) => ({ moods: toggleInList(b.moods, mood) }));
    },
    [brief.moods, patchBrief, showToast, t]
  );

  // Voice recorder (simulated). The interval lives here so it keeps ticking
  // even if the user navigates away mid-recording.
  useEffect(() => {
    if (brief.voice.status !== 'recording') return undefined;
    const id = setInterval(() => setBrief((b) => ({ ...b, voice: { ...b.voice, seconds: b.voice.seconds + 1 } })), 1000);
    return () => clearInterval(id);
  }, [brief.voice.status]);

  const toggleVoiceRecording = useCallback(() => {
    if (brief.voice.status !== 'recording') {
      patchBrief({ voice: { status: 'recording', seconds: 0 } });
    } else {
      patchBrief((b) => ({ voice: { ...b.voice, status: 'saved' } }));
      showToast(t('brief.voice.saved'), 'success');
    }
  }, [brief.voice.status, patchBrief, showToast, t]);

  const deleteSavedVoice = useCallback(() => {
    patchBrief((b) => ({ voice: { ...b.voice, status: 'deleted' } }));
    showToast(t('brief.voice.deleted'), 'info');
  }, [patchBrief, showToast, t]);

  const checkout = useMemo(() => {
    const isExpress = brief.delivery === 'express';
    const total = brief.basePrice + (isExpress ? EXPRESS_FEE : 0) + (brief.sourceFiles ? SOURCE_FILES_FEE : 0);
    return { isExpress, hasSource: brief.sourceFiles, total };
  }, [brief.basePrice, brief.delivery, brief.sourceFiles]);

  // ==================== PROJECT ROOM ====================
  const [project, setProject] = useState({
    packageId: 'starterReels',
    brand: null,
    brandKey: 'brief.defaultBrand',
    revisionsLeft: MAX_REVISIONS,
    approved: false,
    messages: INITIAL_MESSAGES,
    typing: false,
    ratingOpen: false,
    rating: 0,
    celebrate: 0,
  });

  const submitBriefOrder = useCallback(() => {
    const typed = brief.brandName === null ? null : brief.brandName.trim();
    setProject((p) => ({
      ...p,
      packageId: brief.packageId,
      brand: typed || null,
      brandKey: brief.brandName === null ? 'brief.defaultBrand' : 'brief.newProject',
    }));
    showToast(t('brief.submitted'), 'success');
  }, [brief.brandName, brief.packageId, showToast, t]);

  const appendChatMessage = useCallback((msg) => {
    setProject((p) => ({ ...p, messages: [...p.messages, { id: nextId('msg'), ...msg }] }));
  }, []);

  // Simulated reply: designer starts "typing", then answers.
  const replyTimers = useRef([]);
  useEffect(() => () => replyTimers.current.forEach(clearTimeout), []);
  const simulateReply = useCallback(() => {
    replyTimers.current.forEach(clearTimeout);
    replyTimers.current = [
      setTimeout(() => setProject((p) => ({ ...p, typing: true })), 700),
      setTimeout(() => {
        setProject((p) => ({
          ...p,
          typing: false,
          messages: [...p.messages, { id: nextId('msg'), sender: 'designer', key: 'project.autoReply' }],
        }));
      }, 2600),
    ];
  }, []);

  const sendChatMessage = useCallback(
    (msg) => {
      appendChatMessage({ sender: 'client', ...msg });
      simulateReply();
    },
    [appendChatMessage, simulateReply]
  );

  const submitRevisionRequest = useCallback(
    (note) => {
      const left = Math.max(0, project.revisionsLeft - 1);
      setProject((p) => ({ ...p, revisionsLeft: left }));
      appendChatMessage({ sender: 'client', labelKey: 'project.revisionPrefix', text: note });
      simulateReply();
      showToast(t('project.revisionSent', { left }), 'success');
    },
    [project.revisionsLeft, appendChatMessage, simulateReply, showToast, t]
  );

  const ratingTimer = useRef(null);
  const approveDraft = useCallback(() => {
    if (project.approved) return;
    setProject((p) => ({ ...p, approved: true, celebrate: p.celebrate + 1 }));
    appendChatMessage({ sender: 'system', key: 'project.approvedMsg' });
    clearTimeout(ratingTimer.current);
    ratingTimer.current = setTimeout(() => setProject((p) => ({ ...p, ratingOpen: true })), 1100);
  }, [project.approved, appendChatMessage]);

  const setRating = useCallback((rating) => setProject((p) => ({ ...p, rating })), []);

  const closeRatingModal = useCallback(() => {
    setProject((p) => ({ ...p, ratingOpen: false }));
    showToast(t('project.ratingThanks'), 'success');
  }, [showToast, t]);

  // ==================== DESIGNER ====================
  const [designer, setDesigner] = useState({
    jobs: INITIAL_JOBS,
    accepted: [],
    escrow: 3200,
    available: 6800,
    total: 24500,
    transactions: INITIAL_TRANSACTIONS,
    withdrawOpen: false,
    onboardingSubmitted: false,
  });

  const acceptJob = useCallback(
    (jobId) => {
      const job = designer.jobs.find((j) => j.id === jobId);
      if (!job) return;
      setDesigner((d) => ({
        ...d,
        jobs: d.jobs.filter((j) => j.id !== jobId),
        accepted: [...d.accepted, job],
        escrow: d.escrow + job.payout,
      }));
      showToast(t('designer.accepted', { id: job.id }), 'success');
    },
    [designer.jobs, showToast, t]
  );

  const setWithdrawOpen = useCallback((open) => setDesigner((d) => ({ ...d, withdrawOpen: open })), []);

  const confirmWithdrawal = useCallback(
    (amount, method) => {
      if (!amount || amount <= 0 || amount > designer.available) {
        showToast(t('designer.insufficient'), 'info');
        return false;
      }
      setDesigner((d) => ({
        ...d,
        available: d.available - amount,
        withdrawOpen: false,
        transactions: [
          { id: nextId('tx'), kind: 'withdrawalRequest', method, date: null, amount: -amount, status: 'pending' },
          ...d.transactions,
        ],
      }));
      showToast(t('designer.withdrawSent', { amount: money(amount) }), 'success');
      return true;
    },
    [designer.available, showToast, t, money]
  );

  const submitOnboarding = useCallback(() => {
    setDesigner((d) => ({ ...d, onboardingSubmitted: true }));
    showToast(t('designer.joinReceived'), 'success');
  }, [showToast, t]);

  const resetOnboarding = useCallback(() => setDesigner((d) => ({ ...d, onboardingSubmitted: false })), []);

  const value = {
    toasts,
    showToast,
    dismissToast,
    brief,
    patchBrief,
    setBriefService,
    startBriefWithService,
    selectPackage,
    changeBriefStep,
    toggleAudience,
    toggleDetail,
    toggleMood,
    toggleVoiceRecording,
    deleteSavedVoice,
    checkout,
    submitBriefOrder,
    project,
    sendChatMessage,
    submitRevisionRequest,
    approveDraft,
    setRating,
    closeRatingModal,
    designer,
    acceptJob,
    setWithdrawOpen,
    confirmWithdrawal,
    submitOnboarding,
    resetOnboarding,
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return ctx;
}
