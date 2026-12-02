import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_AUDIENCES,
  DEFAULT_PRICES,
  EXPRESS_FEE,
  INITIAL_JOBS,
  INITIAL_MESSAGES,
  INITIAL_TRANSACTIONS,
  MAX_REVISIONS,
  SOURCE_FILES_FEE,
  defaultDetailsFor,
} from '../data/content';
import { egp, fmt } from '../lib/format';

const AppStoreContext = createContext(null);

let uid = 0;
const nextId = (prefix) => `${prefix}-${Date.now()}-${++uid}`;

const initialBrief = () => ({
  step: 1,
  service: 'reels',
  basePrice: 4500,
  packageName: 'باقة ريلز (بداية)',
  showPackageBadge: false,
  brandName: 'براند نورا للملابس',
  industry: 'ملابس وأزياء',
  audiences: [...DEFAULT_AUDIENCES],
  details: defaultDetailsFor('reels'),
  footage: 'ready',
  rawLink: '',
  copywriting: true,
  colorsNote: '',
  moods: [],
  refLink: '',
  voice: { status: 'idle', seconds: 0 }, // idle | recording | saved
  delivery: 'normal',
  sourceFiles: false,
  payment: 'instapay',
});

export function AppStoreProvider({ children }) {
  // ==================== TOASTS ====================
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((message, type = 'info') => {
    const id = nextId('toast');
    setToasts((t) => [...t, { id, message, type, leaving: false }]);
    setTimeout(() => {
      setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 300);
    }, 3200);
  }, []);

  // ==================== SMART BRIEF ====================
  const [brief, setBrief] = useState(initialBrief);
  const patchBrief = useCallback((patch) => setBrief((b) => ({ ...b, ...(typeof patch === 'function' ? patch(b) : patch) })), []);

  const setBriefService = useCallback(
    (service) => patchBrief({ service, details: defaultDetailsFor(service) }),
    [patchBrief]
  );

  const startBriefWithService = useCallback(
    (service) =>
      patchBrief({
        packageName: '',
        basePrice: DEFAULT_PRICES[service] || 4500,
        showPackageBadge: false,
        service,
        details: defaultDetailsFor(service),
        step: 1,
      }),
    [patchBrief]
  );

  const selectPackage = useCallback(
    (name, price, service) =>
      patchBrief({
        packageName: name,
        basePrice: price,
        showPackageBadge: true,
        service,
        details: defaultDetailsFor(service),
        step: 1,
      }),
    [patchBrief]
  );

  const changeBriefStep = useCallback(
    (delta) => patchBrief((b) => ({ step: Math.min(4, Math.max(1, b.step + delta)) })),
    [patchBrief]
  );

  const toggleInList = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const toggleAudience = useCallback((a) => patchBrief((b) => ({ audiences: toggleInList(b.audiences, a) })), [patchBrief]);

  const toggleDetail = useCallback(
    (groupKey, option) =>
      patchBrief((b) => ({ details: { ...b.details, [groupKey]: toggleInList(b.details[groupKey] || [], option) } })),
    [patchBrief]
  );

  const toggleMood = useCallback(
    (mood) => {
      setBrief((b) => {
        if (b.moods.includes(mood)) return { ...b, moods: b.moods.filter((m) => m !== mood) };
        if (b.moods.length >= 2) {
          queueMicrotask(() => showToast('يمكنك اختيار ستايلين بحد أقصى', 'info'));
          return b;
        }
        return { ...b, moods: [...b.moods, mood] };
      });
    },
    [showToast]
  );

  // Voice recorder (simulated). The ticking interval lives in the provider so
  // it keeps running even if the user navigates away mid-recording.
  useEffect(() => {
    if (brief.voice.status !== 'recording') return undefined;
    const id = setInterval(
      () => setBrief((b) => ({ ...b, voice: { ...b.voice, seconds: b.voice.seconds + 1 } })),
      1000
    );
    return () => clearInterval(id);
  }, [brief.voice.status]);

  const toggleVoiceRecording = useCallback(() => {
    if (brief.voice.status !== 'recording') {
      patchBrief({ voice: { status: 'recording', seconds: 0 } });
    } else {
      patchBrief((b) => ({ voice: { ...b.voice, status: 'saved' } }));
      showToast('تم حفظ الرسالة الصوتية وإرفاقها بالطلب', 'success');
    }
  }, [brief.voice.status, patchBrief, showToast]);

  const deleteSavedVoice = useCallback(() => {
    patchBrief((b) => ({ voice: { ...b.voice, status: 'deleted' } }));
    showToast('تم حذف الرسالة الصوتية', 'info');
  }, [patchBrief, showToast]);

  const checkout = useMemo(() => {
    const isExpress = brief.delivery === 'express';
    const total = brief.basePrice + (isExpress ? EXPRESS_FEE : 0) + (brief.sourceFiles ? SOURCE_FILES_FEE : 0);
    return { isExpress, hasSource: brief.sourceFiles, total };
  }, [brief.basePrice, brief.delivery, brief.sourceFiles]);

  // ==================== PROJECT ROOM ====================
  const [project, setProject] = useState({
    title: 'باقة ريلز (بداية) — براند نورا للملابس',
    revisionsLeft: MAX_REVISIONS,
    approved: false,
    messages: INITIAL_MESSAGES,
    ratingOpen: false,
    rating: 0,
  });

  const submitBriefOrder = useCallback(() => {
    const brand = brief.brandName.trim() || 'مشروعك الجديد';
    setProject((p) => ({ ...p, title: `${brief.packageName || 'طلب خدمة مخصص'} — ${brand}` }));
    showToast('تم تأكيد الطلب وحجز المبلغ بنظام Escrow! جاري فتح غرفة المشروع...', 'success');
  }, [brief.brandName, brief.packageName, showToast]);

  const appendChatMessage = useCallback((msg) => {
    setProject((p) => ({ ...p, messages: [...p.messages, { id: nextId('msg'), ...msg }] }));
  }, []);

  const submitRevisionRequest = useCallback(
    (note) => {
      const left = Math.max(0, project.revisionsLeft - 1);
      setProject((p) => ({ ...p, revisionsLeft: left }));
      appendChatMessage({ sender: 'client', label: 'طلب تعديل رسمي:', text: note });
      showToast(`تم إرسال طلب التعديل. التعديلات المتبقية: ${left}`, 'success');
    },
    [project.revisionsLeft, appendChatMessage, showToast]
  );

  const ratingTimer = useRef(null);
  const approveDraft = useCallback(() => {
    if (project.approved) return;
    setProject((p) => ({ ...p, approved: true }));
    appendChatMessage({ sender: 'system', text: 'تم اعتماد التصميم وتحميل النسخة النهائية بنجاح. شكراً لاستخدامك منصة فريم!' });
    clearTimeout(ratingTimer.current);
    ratingTimer.current = setTimeout(() => setProject((p) => ({ ...p, ratingOpen: true })), 450);
  }, [project.approved, appendChatMessage]);

  const setRating = useCallback((rating) => setProject((p) => ({ ...p, rating })), []);

  const closeRatingModal = useCallback(() => {
    setProject((p) => ({ ...p, ratingOpen: false }));
    showToast('شكراً لتقييمك! نتطلع للعمل معك في مشاريعك القادمة', 'success');
  }, [showToast]);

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
      showToast(`تم قبول الطلب #${job.id} ونقله إلى مشاريعك الحالية!`, 'success');
    },
    [designer.jobs, showToast]
  );

  const setWithdrawOpen = useCallback((open) => setDesigner((d) => ({ ...d, withdrawOpen: open })), []);

  const confirmWithdrawal = useCallback(
    (amount, method) => {
      if (!amount || amount > designer.available) {
        showToast('المبلغ المطلوب أكبر من الرصيد المتاح للسحب', 'info');
        return false;
      }
      setDesigner((d) => ({
        ...d,
        available: d.available - amount,
        withdrawOpen: false,
        transactions: [
          {
            id: nextId('tx'),
            label: `طلب سحب أرباح عبر ${method}`,
            date: 'اليوم',
            amount: `-${egp(amount)}`,
            amountClass: 'text-slate-700',
            status: 'قيد التحويل',
            statusClass: 'bg-amber-100 text-amber-700',
          },
          ...d.transactions,
        ],
      }));
      showToast(`تم إرسال طلب سحب ${fmt(amount)} ج.م بنجاح!`, 'success');
      return true;
    },
    [designer.available, showToast]
  );

  const submitOnboarding = useCallback(() => {
    setDesigner((d) => ({ ...d, onboardingSubmitted: true }));
    showToast('تم استلام طلبك بنجاح!', 'success');
  }, [showToast]);

  const resetOnboarding = useCallback(() => setDesigner((d) => ({ ...d, onboardingSubmitted: false })), []);

  const value = {
    toasts,
    showToast,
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
    appendChatMessage,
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
