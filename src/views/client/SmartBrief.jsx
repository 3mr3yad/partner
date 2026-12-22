import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../../store/AppStore';
import { useI18n } from '../../i18n/I18nProvider';
import {
  AUDIENCES,
  DETAIL_GROUPS,
  EXPRESS_FEE,
  INDUSTRIES,
  MOODS,
  PAYMENT_METHODS,
  SERVICES,
  SOURCE_FILES_FEE,
  detailGroupKey,
} from '../../data/content';
import { cx, fmt, mmss } from '../../lib/format';
import { EASE } from '../../lib/motion';
import { BackArrow, CountUp, ForwardArrow, Page } from '../../components/ui';

/* ---------- Small building blocks ---------- */
function Chip({ on, onClick, children, shape = 'pill' }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.93 }}
      className={cx('chip relative', shape === 'tile' && 'rounded-2xl px-3 py-3.5', on ? 'chip-on' : 'chip-off')}
    >
      <span className="flex items-center justify-center gap-1.5">
        <AnimatePresence initial={false}>
          {on && (
            <motion.i
              className="fa-solid fa-check text-[10px]"
              initial={{ scale: 0, width: 0 }}
              animate={{ scale: 1, width: 'auto' }}
              exit={{ scale: 0, width: 0 }}
            />
          )}
        </AnimatePresence>
        {children}
      </span>
    </motion.button>
  );
}

function OptionCard({ selected, onSelect, children, className, type = 'radio' }) {
  return (
    <motion.label
      whileTap={{ scale: 0.98 }}
      className={cx(
        'relative flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 transition-all duration-300',
        selected ? 'border-violet bg-violet/[0.07] shadow-violet-sm' : 'border-white/10 bg-white/[0.03] hover:border-white/25',
        className
      )}
    >
      <input type={type} checked={selected} onChange={onSelect} className="sr-only" />
      {children}
      <span
        className={cx(
          'grid h-5 w-5 shrink-0 place-items-center border-2 transition-all duration-300',
          type === 'radio' ? 'rounded-full' : 'rounded-md',
          selected ? 'border-violet bg-violet' : 'border-white/25'
        )}
      >
        {selected && <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} className="fa-solid fa-check text-[9px] text-ink" />}
      </span>
    </motion.label>
  );
}

/* ---------- STEP 1: Basics ---------- */
function StepBasics() {
  const { brief, patchBrief, setBriefService, toggleAudience } = useAppStore();
  const { t } = useI18n();
  return (
    <div className="space-y-7">
      <div>
        <label className="label">{t('brief.serviceLabel')}</label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SERVICES.map((svc) => {
            const selected = brief.service === svc.id;
            return (
              <motion.button
                key={svc.id}
                type="button"
                onClick={() => setBriefService(svc.id)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.96 }}
                className={cx(
                  'relative flex flex-col items-center gap-2.5 rounded-2xl border p-4 text-xs font-bold transition-colors duration-300',
                  selected ? 'border-violet bg-violet/[0.08] text-white shadow-violet-sm' : 'border-white/10 bg-white/[0.03] text-mist hover:border-white/25'
                )}
              >
                <span
                  className={cx(
                    'grid h-11 w-11 place-items-center rounded-xl text-base transition-all duration-300',
                    selected ? `bg-gradient-to-br ${svc.tint} text-ink` : 'bg-white/5 text-mist'
                  )}
                >
                  <i className={`fa-solid ${svc.icon}`}></i>
                </span>
                {t(`services.${svc.id}.short`)}
                {selected && (
                  <motion.span
                    layoutId="svc-check"
                    className="absolute -top-2 -end-2 grid h-6 w-6 place-items-center rounded-full bg-violet text-[10px] text-ink shadow-violet-sm"
                  >
                    <i className="fa-solid fa-check"></i>
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="label">{t('brief.brandLabel')}</label>
        <input
          type="text"
          value={brief.brandName ?? t('brief.defaultBrand')}
          onChange={(e) => patchBrief({ brandName: e.target.value })}
          placeholder={t('brief.brandPlaceholder')}
          className="input"
        />
      </div>

      <div>
        <label className="label">{t('brief.industryLabel')}</label>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((ind) => (
            <Chip key={ind} on={brief.industry === ind} onClick={() => patchBrief({ industry: ind })}>
              {t(`brief.industries.${ind}`)}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <label className="label">{t('brief.audienceLabel')}</label>
        <div className="flex flex-wrap gap-2">
          {AUDIENCES.map((a) => (
            <Chip key={a} on={brief.audiences.includes(a)} onClick={() => toggleAudience(a)}>
              {t(`brief.audiences.${a}`)}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- STEP 2: Service details ---------- */
function StepServiceDetails() {
  const { brief, patchBrief, toggleDetail } = useAppStore();
  const { t } = useI18n();
  const kind = detailGroupKey(brief.service);

  return (
    <div className="space-y-7">
      {DETAIL_GROUPS[kind].map((g) => {
        const selected = brief.details[g.key] || [];
        return (
          <div key={`${kind}-${g.key}`}>
            <label className="label">{t(`brief.groups.${g.key}.label`)}</label>
            <div className={g.layout === 'grid' ? 'grid grid-cols-1 gap-3 sm:grid-cols-3' : 'flex flex-wrap gap-2'}>
              {g.options.map((opt) => (
                <Chip
                  key={opt}
                  shape={g.layout === 'grid' ? 'tile' : 'pill'}
                  on={selected.includes(opt)}
                  onClick={() => toggleDetail(g.key, opt)}
                >
                  {t(`brief.groups.${g.key}.options.${opt}`)}
                </Chip>
              ))}
            </div>
          </div>
        );
      })}

      {kind === 'video' && (
        <>
          <div>
            <label className="label">{t('brief.footageLabel')}</label>
            <div className="grid gap-3 sm:grid-cols-2">
              {['ready', 'stock'].map((v) => (
                <OptionCard key={v} selected={brief.footage === v} onSelect={() => patchBrief({ footage: v })}>
                  <span className="text-sm font-bold text-white">{t(`brief.footage.${v}`)}</span>
                </OptionCard>
              ))}
            </div>
          </div>
          <div>
            <label className="label">{t('brief.rawLinkLabel')}</label>
            <input
              type="url"
              dir="ltr"
              value={brief.rawLink}
              onChange={(e) => patchBrief({ rawLink: e.target.value })}
              placeholder="https://drive.google.com/..."
              className="input"
            />
          </div>
        </>
      )}

      {kind === 'social' && (
        <OptionCard type="checkbox" selected={brief.copywriting} onSelect={(e) => patchBrief({ copywriting: e.target.checked })}>
          <div>
            <div className="text-sm font-bold text-white">{t('brief.copyTitle')}</div>
            <div className="mt-0.5 text-xs text-mist">{t('brief.copySub')}</div>
          </div>
        </OptionCard>
      )}

      {kind === 'logo' && (
        <div>
          <label className="label">{t('brief.colorsLabel')}</label>
          <input
            type="text"
            value={brief.colorsNote}
            onChange={(e) => patchBrief({ colorsNote: e.target.value })}
            placeholder={t('brief.colorsPlaceholder')}
            className="input"
          />
        </div>
      )}
    </div>
  );
}

/* ---------- STEP 3: Mood & voice ---------- */
function VoiceRecorder() {
  const { brief, toggleVoiceRecording, deleteSavedVoice, showToast } = useAppStore();
  const { t } = useI18n();
  const { status, seconds } = brief.voice;
  const recording = status === 'recording';

  return (
    <div className="relative overflow-hidden rounded-3xl border border-violet/20 bg-gradient-to-br from-violet/[0.07] to-violet-pink/[0.07] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <i className="fa-solid fa-microphone text-violet"></i>
            {t('brief.voice.title')}
          </div>
          <p className="mt-1 text-xs text-mist">{t('brief.voice.sub')}</p>
        </div>
        <motion.button
          type="button"
          onClick={toggleVoiceRecording}
          whileTap={{ scale: 0.94 }}
          className={cx('btn relative px-5 py-3 text-xs', recording ? 'bg-rose-500 text-white' : 'bg-violet text-ink shadow-violet-sm')}
        >
          {recording && <span className="absolute inset-0 animate-ping rounded-2xl bg-rose-500/40"></span>}
          <i className={`fa-solid ${recording ? 'fa-stop' : 'fa-microphone'} relative`}></i>
          <span className="relative">
            {recording ? t('brief.voice.stop') : status === 'idle' ? t('brief.voice.start') : t('brief.voice.retry')}
          </span>
        </motion.button>
      </div>

      <AnimatePresence mode="wait">
        {recording && (
          <motion.div
            key="rec"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-rose-400/30 bg-ink/60 p-3">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 animate-pulse rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,.8)]"></span>
                <span className="text-xs font-bold text-rose-300">{t('brief.voice.recording')}</span>
                <div className="flex h-6 items-center gap-1">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <span key={i} className="wave-bar w-1 rounded-full bg-violet shadow-violet-sm"></span>
                  ))}
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-white" dir="ltr">
                {mmss(seconds)}
              </span>
            </div>
          </motion.div>
        )}

        {status === 'saved' && (
          <motion.div
            key="saved"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-violet/30 bg-ink/60 p-3">
              <div className="flex items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => showToast(t('brief.voice.playing'), 'info')}
                  className="grid h-9 w-9 place-items-center rounded-full bg-violet text-xs text-ink shadow-violet-sm"
                >
                  <i className="fa-solid fa-play"></i>
                </motion.button>
                <div>
                  <div className="text-xs font-bold text-white">{t('brief.voice.attached')}</div>
                  <div className="text-[11px] text-mist">{t('brief.voice.duration', { time: mmss(seconds) })}</div>
                </div>
              </div>
              <button type="button" onClick={deleteSavedVoice} className="rounded-lg px-2 py-1 text-xs font-bold text-rose-400 hover:bg-rose-500/10">
                <i className="fa-solid fa-trash me-1"></i> {t('common.delete')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StepMood() {
  const { brief, patchBrief, toggleMood } = useAppStore();
  const { t } = useI18n();
  return (
    <div className="space-y-7">
      <div>
        <label className="label mb-1">{t('brief.moodLabel')}</label>
        <p className="mb-4 text-xs text-mist">{t('brief.moodSub')}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {MOODS.map((md, i) => {
            const selected = brief.moods.includes(md.id);
            return (
              <motion.button
                type="button"
                key={md.id}
                onClick={() => toggleMood(md.id)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.96 }}
                className={cx(
                  'group relative rounded-2xl border-2 p-2.5 text-start transition-colors duration-300',
                  selected ? 'border-violet bg-violet/[0.06] shadow-violet-sm' : 'border-white/10 hover:border-white/25'
                )}
              >
                <div
                  className={`mb-2 grid h-20 place-items-center overflow-hidden rounded-xl bg-gradient-to-tr ${md.gradient} text-xs font-bold text-white`}
                >
                  <span className="transition-transform duration-500 group-hover:scale-125">{md.tile}</span>
                </div>
                <div className="text-center text-xs font-bold text-white">{t(`brief.moods.${md.id}`)}</div>
                <AnimatePresence>
                  {selected && (
                    <motion.span
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                      className="absolute -top-2 -end-2 grid h-7 w-7 place-items-center rounded-full bg-violet text-xs text-ink shadow-violet"
                    >
                      <i className="fa-solid fa-check"></i>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="label">{t('brief.refLabel')}</label>
        <input
          type="url"
          dir="ltr"
          value={brief.refLink}
          onChange={(e) => patchBrief({ refLink: e.target.value })}
          placeholder="https://instagram.com/example"
          className="input"
        />
      </div>

      <VoiceRecorder />
    </div>
  );
}

/* ---------- STEP 4: Checkout ---------- */
function SummaryRow({ label, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="flex justify-between overflow-hidden text-xs text-mist"
    >
      <span>{label}</span>
      <span className="font-bold text-white">{value}</span>
    </motion.div>
  );
}

function StepCheckout() {
  const { brief, patchBrief, checkout } = useAppStore();
  const { t, money, lang } = useI18n();
  const currency = t('common.currency');

  return (
    <div className="space-y-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label">{t('brief.deliveryLabel')}</label>
          <div className="space-y-2.5">
            {['normal', 'express'].map((v) => (
              <OptionCard key={v} selected={brief.delivery === v} onSelect={() => patchBrief({ delivery: v })}>
                <div className="flex flex-1 items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{t(`brief.delivery.${v}`)}</span>
                  <span className={cx('text-xs font-bold', v === 'normal' ? 'text-violet' : 'text-white')}>
                    {v === 'normal' ? t('brief.included') : `+${money(EXPRESS_FEE)}`}
                  </span>
                </div>
              </OptionCard>
            ))}
          </div>
        </div>

        <div>
          <label className="label">{t('brief.addonsLabel')}</label>
          <OptionCard type="checkbox" selected={brief.sourceFiles} onSelect={(e) => patchBrief({ sourceFiles: e.target.checked })}>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{t('brief.sourceFiles')}</span>
                <span className="whitespace-nowrap text-xs font-bold text-white">+{money(SOURCE_FILES_FEE)}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-mist">{t('brief.sourceFilesSub')}</div>
            </div>
          </OptionCard>
        </div>
      </div>

      <div>
        <label className="label">{t('brief.paymentLabel')}</label>
        <div className="grid gap-3 sm:grid-cols-3">
          {PAYMENT_METHODS.map((p) => (
            <OptionCard key={p.id} selected={brief.payment === p.id} onSelect={() => patchBrief({ payment: p.id })}>
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-violet">
                  <i className={`fa-solid ${p.icon}`}></i>
                </span>
                <div>
                  <div className="text-xs font-bold text-white">{t(`brief.payments.${p.id}.title`)}</div>
                  <div className={cx('text-[10px]', p.highlight ? 'font-semibold text-violet' : 'text-mist')}>
                    {t(`brief.payments.${p.id}.sub`)}
                  </div>
                </div>
              </div>
            </OptionCard>
          ))}
        </div>
      </div>

      {/* Order summary */}
      <div className="space-y-2.5 rounded-3xl border border-white/10 bg-ink/50 p-5">
        <div className="flex justify-between text-xs text-mist">
          <span>{brief.packageId ? t(`packages.${brief.packageId}.name`) : t('brief.selectedService')}</span>
          <span className="font-bold text-white">{money(brief.basePrice)}</span>
        </div>
        <AnimatePresence initial={false}>
          {checkout.isExpress && <SummaryRow key="exp" label={t('brief.expressFee')} value={money(EXPRESS_FEE)} />}
          {checkout.hasSource && <SummaryRow key="src" label={t('brief.sourceFiles')} value={money(SOURCE_FILES_FEE)} />}
        </AnimatePresence>
        <div className="flex items-center justify-between border-t border-white/10 pt-3">
          <span className="font-bold text-white">{t('brief.total')}</span>
          <span className="text-2xl font-bold text-violet text-glow">
            {lang === 'en' && `${currency} `}
            <CountUp value={checkout.total} duration={0.6} format={fmt} />
            {lang === 'ar' && ` ${currency}`}
          </span>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-violet/25 bg-violet/[0.06] p-4 text-xs leading-relaxed text-white/90">
        <i className="fa-solid fa-shield-halved mt-0.5 text-lg text-violet"></i>
        <span>
          <strong className="text-violet">{t('brief.escrowTitle')}</strong> {t('brief.escrowText')}
        </span>
      </div>
    </div>
  );
}

/* ---------- Stepper ---------- */
function Stepper({ step }) {
  const { m } = useI18n();
  return (
    <div className="relative grid grid-cols-4">
      <div className="absolute inset-x-[12.5%] top-5 h-1 rounded-full bg-white/10"></div>
      <motion.div
        className="absolute inset-x-[12.5%] top-5 h-1 origin-right rounded-full bg-gradient-to-l from-violet to-violet-pink shadow-violet-sm ltr:origin-left ltr:bg-gradient-to-r"
        animate={{ scaleX: (step - 1) / 3 }}
        transition={{ duration: 0.6, ease: EASE }}
      />
      {m.brief.stepShort.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const current = n === step;
        return (
          <div key={label} className="relative flex flex-col items-center gap-2">
            <motion.div
              animate={{ scale: current ? 1.12 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className={cx(
                'grid h-11 w-11 place-items-center rounded-2xl text-sm font-bold transition-colors duration-300',
                done && 'bg-violet text-ink',
                current && 'bg-violet text-ink shadow-violet ring-4 ring-violet/20',
                !done && !current && 'border border-white/15 bg-ink-3 text-mist'
              )}
            >
              {done ? <i className="fa-solid fa-check"></i> : n}
            </motion.div>
            <span className={cx('hidden text-[11px] font-semibold sm:block', current ? 'text-white' : 'text-mist')}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

const STEPS = [StepBasics, StepServiceDetails, StepMood, StepCheckout];

export default function SmartBrief() {
  const navigate = useNavigate();
  const { brief, changeBriefStep, submitBriefOrder } = useAppStore();
  const { t, path, money, isRTL } = useI18n();
  const { step, direction } = brief;
  const StepComponent = STEPS[step - 1];

  // Forward slides in from the reading direction's "end" side.
  const offset = (d) => d * 48 * (isRTL ? -1 : 1);
  const slide = {
    enter: (d) => ({ x: offset(d), opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d) => ({ x: -offset(d), opacity: 0 }),
  };

  const submit = () => {
    submitBriefOrder();
    navigate(path('/project'));
  };

  return (
    <Page className="mx-auto max-w-3xl">
      <div className="card overflow-hidden">
        {/* Header */}
        <div className="relative overflow-hidden border-b border-white/10 bg-ink-3/60 p-6 sm:p-8">
          <div className="absolute -top-20 -end-20 h-56 w-56 animate-blob rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,0.15),rgba(182,81,252,0.075)_45%,transparent)]"></div>
          <div className="relative mb-7 flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="kicker">
                <i className="fa-solid fa-wand-magic-sparkles"></i> {t('brief.tag')}
              </span>
              <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">{t('brief.title')}</h2>
              <AnimatePresence mode="wait">
                <motion.p
                  key={step}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mt-1 text-xs text-mist"
                >
                  {t(`brief.steps.${step - 1}`)}
                </motion.p>
              </AnimatePresence>
            </div>
            <AnimatePresence>
              {brief.showPackageBadge && brief.packageId && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="rounded-full bg-violet px-3 py-1.5 text-xs font-bold text-ink shadow-violet-sm"
                >
                  {t(`packages.${brief.packageId}.name`)} — {money(brief.basePrice)}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="relative">
            <Stepper step={step} />
          </div>
        </div>

        {/* Body */}
        <div className="overflow-hidden p-6 sm:p-8">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={step}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: EASE }}
            >
              <StepComponent />
            </motion.div>
          </AnimatePresence>

          {/* Footer buttons */}
          <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-6">
            {step > 1 ? (
              <button type="button" onClick={() => changeBriefStep(-1)} className="btn-ghost px-5 py-3 text-sm">
                <BackArrow className="text-xs" /> {t('common.prev')}
              </button>
            ) : (
              <span />
            )}
            {step < 4 ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                onClick={() => changeBriefStep(1)}
                className="btn-violet group px-6 py-3 text-sm"
              >
                {t('common.next')}
                <ForwardArrow className="text-xs transition-transform duration-300 group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                onClick={submit}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.03 }}
                className="btn-violet px-6 py-3.5 text-sm shadow-violet"
              >
                <i className="fa-solid fa-circle-check"></i>
                {t('brief.submit')}
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </Page>
  );
}
