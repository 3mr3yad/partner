import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../../store/AppStore';
import { useI18n } from '../../i18n/I18nProvider';
import { MAX_REVISIONS, PROJECT_ID } from '../../data/content';
import { cx } from '../../lib/format';
import { EASE } from '../../lib/motion';
import { Page } from '../../components/ui';

const STATUS_ICONS = ['fa-clipboard-check', 'fa-gears', 'fa-eye', 'fa-flag-checkered'];

function StatusTracker({ approved }) {
  const { m } = useI18n();
  const current = approved ? 3 : 2; // index of the active step
  return (
    <div className="relative grid grid-cols-4">
      <div className="absolute inset-x-[12.5%] top-5 h-1 rounded-full bg-white/10"></div>
      <motion.div
        className="absolute inset-x-[12.5%] top-5 h-1 origin-right rounded-full bg-gradient-to-l from-violet to-violet-pink shadow-violet-sm ltr:origin-left ltr:bg-gradient-to-r"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: current / 3 }}
        transition={{ duration: 1, ease: EASE, delay: 0.2 }}
      />
      {m.project.statuses.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="relative flex flex-col items-center gap-2 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: active ? 1.12 : 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.1 * i }}
              className={cx(
                'relative grid h-11 w-11 place-items-center rounded-2xl text-sm',
                done && 'bg-violet text-ink',
                active && 'bg-violet text-ink shadow-violet',
                !done && !active && 'border border-white/15 bg-ink-3 text-mist'
              )}
            >
              {active && !approved && <span className="absolute inset-0 animate-ping rounded-2xl bg-violet/30"></span>}
              <i className={cx('fa-solid relative', done ? 'fa-check' : STATUS_ICONS[i])}></i>
            </motion.div>
            <span className={cx('text-[11px] font-semibold', active || done ? 'text-white' : 'text-mist')}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

function ChatMessage({ msg }) {
  const { t } = useI18n();
  const anim = {
    initial: { opacity: 0, y: 12, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { type: 'spring', stiffness: 380, damping: 28 },
  };

  if (msg.sender === 'notice') {
    return (
      <motion.div {...anim} className="rounded-xl bg-white/5 p-2.5 text-center text-[11px] text-mist">
        {t(msg.key)}
      </motion.div>
    );
  }
  if (msg.sender === 'system') {
    return (
      <motion.div {...anim} className="rounded-xl border border-violet/30 bg-violet/10 p-2.5 text-center text-[11px] font-bold text-violet">
        <i className="fa-solid fa-circle-check me-1"></i> {t(msg.key)}
      </motion.div>
    );
  }
  if (msg.sender === 'designer') {
    return (
      <motion.div {...anim} className="flex items-end gap-2">
        <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet to-violet-pink text-[10px] font-bold text-ink">
          {t('project.designerName').charAt(0)}
        </div>
        <div className="max-w-[80%] rounded-2xl rounded-es-none border border-white/10 bg-ink-3 p-3 text-white">
          <div className="mb-1 text-[11px] font-bold text-violet">{t('project.designerName')}</div>
          {msg.text ?? t(msg.key)}
        </div>
      </motion.div>
    );
  }
  // client
  return (
    <motion.div {...anim} className="flex justify-end">
      <div className="max-w-[80%] rounded-2xl rounded-ee-none bg-violet p-3 font-medium text-ink">
        {msg.attachment ? (
          <>
            <i className="fa-solid fa-file-image me-1"></i> {t('project.attachment', { name: msg.attachment })}
          </>
        ) : (
          <>
            {msg.labelKey && <strong>{t(msg.labelKey)} </strong>}
            {msg.text}
          </>
        )}
      </div>
    </motion.div>
  );
}

function ProjectChat() {
  const { project, sendChatMessage } = useAppStore();
  const { t } = useI18n();
  const [text, setText] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [project.messages.length, project.typing]);

  const send = () => {
    const v = text.trim();
    if (!v) return;
    sendChatMessage({ text: v });
    setText('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.6, ease: EASE }}
      className="card flex h-[520px] flex-col lg:col-span-5"
    >
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <i className="fa-solid fa-comments text-violet"></i>
          {t('project.chatTitle')}
        </div>
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-violet">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet"></span>
          </span>
          {t('project.online')}
        </span>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
        {project.messages.map((msg) => (
          <ChatMessage key={msg.id} msg={msg} />
        ))}
        <AnimatePresence>
          {project.typing && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex items-center gap-2 text-[11px] text-mist"
            >
              <div className="flex items-center gap-1 rounded-2xl rounded-es-none border border-white/10 bg-ink-3 px-3 py-2.5">
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-violet"></span>
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-violet"></span>
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-violet"></span>
              </div>
              {t('project.typing')}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2 border-t border-white/10 p-3">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => sendChatMessage({ attachment: 'brand-guidelines.pdf' })}
          title={t('project.attach')}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-mist transition hover:bg-white/10 hover:text-white"
        >
          <i className="fa-solid fa-paperclip"></i>
        </motion.button>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder={t('project.chatPlaceholder')}
          className="input py-2.5 text-xs"
        />
        <motion.button whileTap={{ scale: 0.9 }} onClick={send} className="btn-violet h-10 shrink-0 px-4 text-xs" aria-label={t('common.send')}>
          <i className="fa-solid fa-paper-plane ltr:rotate-0 rtl:-scale-x-100"></i>
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function ProjectRoom() {
  const { project, approveDraft, submitRevisionRequest, showToast } = useAppStore();
  const { t } = useI18n();
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const { approved } = project;

  const title = `${project.packageId ? t(`packages.${project.packageId}.name`) : t('brief.customOrder')} — ${project.brand ?? t(project.brandKey)}`;

  const openRevision = () => {
    if (project.revisionsLeft <= 0) {
      showToast(t('project.noRevisions', { max: MAX_REVISIONS }), 'info');
      return;
    }
    setRevisionOpen(true);
  };

  const sendRevision = () => {
    const note = revisionNote.trim();
    if (!note) return;
    submitRevisionRequest(note);
    setRevisionNote('');
    setRevisionOpen(false);
  };

  return (
    <Page className="space-y-6">
      {/* Header + tracker */}
      <div className="card relative overflow-hidden p-5 sm:p-7">
        <div className="absolute -top-24 -start-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,0.1),rgba(182,81,252,0.05)_45%,transparent)]"></div>
        <div className="relative mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-violet/30 bg-violet/10 px-2.5 py-1 text-xs font-bold text-violet" dir="ltr">
                #{PROJECT_ID}
              </span>
              <h2 className="text-lg font-bold text-white sm:text-xl">{title}</h2>
            </div>
            <p className="mt-1.5 text-xs text-mist">
              {t('project.specialistLabel')} <strong className="text-white">{t('project.specialist')}</strong>
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-ink/50 px-4 py-2.5 text-xs font-bold text-white">
            <i className="fa-solid fa-rotate-left text-violet"></i>
            <span>{t('project.revisionsLeft')}</span>
            <div className="flex gap-1">
              {Array.from({ length: MAX_REVISIONS }).map((_, i) => (
                <motion.span
                  key={i}
                  animate={{ scale: i < project.revisionsLeft ? 1 : 0.7, opacity: i < project.revisionsLeft ? 1 : 0.3 }}
                  className={cx('h-2.5 w-2.5 rounded-full', i < project.revisionsLeft ? 'bg-violet shadow-violet-sm' : 'bg-white/30')}
                />
              ))}
            </div>
            <span className="text-mist" dir="ltr">
              {project.revisionsLeft}/{MAX_REVISIONS}
            </span>
          </div>
        </div>
        <div className="relative">
          <StatusTracker approved={approved} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Draft preview */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6, ease: EASE }}
          className="card flex flex-col justify-between p-5 sm:p-6 lg:col-span-7"
        >
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-white">
                <i className="fa-solid fa-file-video text-violet"></i>
                {t('project.draftTitle')}
              </h3>
              <AnimatePresence mode="wait">
                <motion.span
                  key={approved ? 'ok' : 'wm'}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={cx(
                    'rounded-full border px-2.5 py-1 text-[11px] font-bold',
                    approved ? 'border-violet/30 bg-violet/10 text-violet' : 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                  )}
                >
                  {approved ? t('project.approvedBadge') : t('project.watermarked')}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="relative flex h-64 select-none flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-ink-4 via-ink-3 to-violet-pink/50 p-6 text-center text-white sm:h-80">
              <div className="bg-grid absolute inset-0 opacity-40"></div>
              {!approved && <div className="absolute inset-x-0 h-16 animate-scan bg-gradient-to-b from-transparent via-violet/15 to-transparent"></div>}
              <motion.span whileHover={{ scale: 1.1 }} className="relative mb-4 grid h-16 w-16 place-items-center rounded-full bg-white/10 backdrop-blur">
                <span className="absolute inset-0 animate-ping rounded-full bg-violet/25"></span>
                <i className="fa-solid fa-play relative text-2xl text-white"></i>
              </motion.span>
              <div className="relative text-lg font-bold">{t('project.previewTitle')}</div>
              <div className="relative mt-1 text-xs text-mist">{t('project.previewMeta')}</div>

              {/* Watermark: blurs, scales and fades away on approval */}
              <div
                className="watermark-overlay pointer-events-none absolute inset-0 flex items-center justify-center"
                style={approved ? { opacity: 0, transform: 'scale(1.08)', filter: 'blur(6px)' } : undefined}
              >
                <div className="grid -rotate-12 grid-cols-2 gap-8 opacity-60">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="rounded border border-white/40 px-3 py-1 text-sm font-bold tracking-widest text-white sm:text-base">
                      {t('project.watermark')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {revisionOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 space-y-3 rounded-2xl border border-amber-400/30 bg-amber-400/[0.06] p-4">
                  <label className="block text-xs font-bold text-amber-200">{t('project.revisionLabel')}</label>
                  <input
                    type="text"
                    autoFocus
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendRevision()}
                    placeholder={t('project.revisionPlaceholder')}
                    className="input py-2.5 text-xs focus:border-amber-400/70 focus:ring-amber-400/10"
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setRevisionOpen(false)} className="rounded-xl px-3 py-2 text-xs font-bold text-mist hover:bg-white/5">
                      {t('common.cancel')}
                    </button>
                    <button onClick={sendRevision} className="btn bg-amber-400 px-4 py-2 text-xs text-ink hover:bg-amber-300">
                      {t('project.sendRevision')}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5 flex flex-wrap gap-3">
            <AnimatePresence mode="wait" initial={false}>
              {approved ? (
                <motion.button
                  key="dl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => showToast(t('project.downloadStarted'), 'success')}
                  className="btn-violet flex-1 px-4 py-3.5 text-sm"
                >
                  <i className="fa-solid fa-cloud-arrow-down"></i>
                  {t('project.download')}
                </motion.button>
              ) : (
                <motion.div key="actions" exit={{ opacity: 0, y: -10 }} className="flex flex-1 flex-wrap gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setRevisionOpen(false);
                      approveDraft();
                    }}
                    className="btn-violet flex-1 px-4 py-3.5 text-sm"
                  >
                    <i className="fa-solid fa-check-double"></i>
                    {t('project.approve')}
                  </motion.button>
                  <button
                    onClick={openRevision}
                    className="btn border border-amber-400/40 px-4 py-3.5 text-sm text-amber-300 hover:bg-amber-400/10"
                  >
                    <i className="fa-solid fa-pen"></i>
                    {t('project.requestRevision')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <ProjectChat />
      </div>
    </Page>
  );
}
