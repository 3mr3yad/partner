import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../../store/AppStore';
import { useI18n } from '../../i18n/I18nProvider';
import { EASE, fadeUp, stagger } from '../../lib/motion';
import { Page } from '../../components/ui';

function AnimatedCheck() {
  return (
    <motion.svg viewBox="0 0 52 52" className="h-20 w-20" initial="hidden" animate="show">
      <motion.circle
        cx="26"
        cy="26"
        r="24"
        fill="none"
        stroke="#B651FC"
        strokeWidth="2.5"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.8, ease: EASE } } }}
      />
      <motion.path
        d="M15 27 l7 7 l15 -15"
        fill="none"
        stroke="#B651FC"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.5, delay: 0.7, ease: EASE } } }}
      />
    </motion.svg>
  );
}

export default function Onboarding() {
  const { designer, submitOnboarding, resetOnboarding } = useAppStore();
  const { t, m } = useI18n();

  const onSubmit = (e) => {
    e.preventDefault();
    submitOnboarding();
  };

  return (
    <Page className="mx-auto max-w-2xl">
      <AnimatePresence mode="wait">
        {!designer.onboardingSubmitted ? (
          <motion.div
            key="form"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.25 } }}
            className="card relative overflow-hidden p-6 sm:p-9"
          >
            <div className="absolute -top-24 -end-24 h-64 w-64 animate-blob rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,0.15),rgba(182,81,252,0.075)_45%,transparent)]"></div>
            <motion.div variants={stagger(0.07)} initial="hidden" animate="show" className="relative">
              <motion.span variants={fadeUp} className="kicker">
                <i className="fa-solid fa-crown"></i> {t('designer.joinBadge')}
              </motion.span>
              <motion.h2 variants={fadeUp} className="mt-3 text-2xl font-bold text-white">
                {t('designer.joinTitle')}
              </motion.h2>
              <motion.p variants={fadeUp} className="mt-1 text-sm text-mist">
                {t('designer.joinSub')}
              </motion.p>

              <motion.div variants={fadeUp} className="mt-5 flex flex-wrap gap-2">
                {m.designer.perks.map((p) => (
                  <span key={p} className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/85">
                    <i className="fa-solid fa-circle-check text-violet"></i> {p}
                  </span>
                ))}
              </motion.div>

              <form onSubmit={onSubmit} className="mt-8 space-y-5">
                <motion.div variants={fadeUp}>
                  <label className="label">{t('designer.fullName')}</label>
                  <input type="text" required placeholder={t('designer.fullNamePlaceholder')} className="input" />
                </motion.div>
                <motion.div variants={fadeUp} className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label">{t('designer.specialty')}</label>
                    <select className="input">
                      {m.designer.specialties.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">{t('designer.experience')}</label>
                    <select className="input">
                      {m.designer.experiences.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </motion.div>
                <motion.div variants={fadeUp}>
                  <label className="label">{t('designer.portfolio')}</label>
                  <input type="url" required dir="ltr" placeholder={t('designer.portfolioPlaceholder')} className="input" />
                </motion.div>
                <motion.label variants={fadeUp} className="flex cursor-pointer items-start gap-3 pt-1 text-xs leading-relaxed text-mist">
                  <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#B651FC]" />
                  <span>{t('designer.terms')}</span>
                </motion.label>
                <motion.button variants={fadeUp} whileTap={{ scale: 0.97 }} type="submit" className="btn-violet w-full py-3.5 text-sm">
                  <i className="fa-solid fa-paper-plane"></i> {t('designer.submitJoin')}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            className="card relative space-y-4 overflow-hidden border-violet/30 p-10 text-center"
          >
            <div className="absolute -top-24 start-0 end-0 mx-auto h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,0.2),rgba(182,81,252,0.1)_45%,transparent)]"></div>
            <div className="relative mx-auto grid w-fit place-items-center">
              <AnimatedCheck />
            </div>
            <h3 className="relative text-xl font-bold text-white">{t('designer.reviewTitle')}</h3>
            <p className="relative mx-auto max-w-md text-sm leading-relaxed text-mist">{t('designer.reviewText')}</p>
            <button onClick={resetOnboarding} className="relative text-xs font-bold text-violet underline-offset-4 hover:underline">
              {t('designer.another')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
