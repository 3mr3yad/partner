import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useAppStore } from '../../store/AppStore';
import { useI18n } from '../../i18n/I18nProvider';
import { JOB_FILTERS, SERVICES } from '../../data/content';
import { cx } from '../../lib/format';
import { Page, SectionHeading, SpotlightCard } from '../../components/ui';

const serviceIcon = (type) => SERVICES.find((s) => s.id === type)?.icon ?? 'fa-star';

function JobCard({ job, onAccept }) {
  const { t, m, money } = useI18n();
  const copy = m.jobs[job.id];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.25 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
    >
      <SpotlightCard className="card flex h-full flex-col justify-between p-5 transition-colors hover:border-violet/30">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5 rounded-full border border-violet/25 bg-violet/10 px-2.5 py-1 text-[11px] font-bold text-violet">
              <i className={`fa-solid ${serviceIcon(job.type)}`}></i>
              {t(`designer.typeLabels.${job.type}`)}
            </span>
            <span className="text-[11px] font-bold text-mist" dir="ltr">
              #{job.id}
            </span>
          </div>
          <h3 className="text-base font-bold text-white">{copy.title}</h3>
          <p className="mt-1 text-xs text-mist">
            {copy.brand} • {copy.industry}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-lg bg-white/5 px-2.5 py-1 font-semibold text-white/80">
              <i className="fa-regular fa-clock me-1 text-violet"></i> {copy.deadline}
            </span>
            {job.urgent && (
              <span className="rounded-lg bg-rose-500/15 px-2.5 py-1 font-semibold text-rose-300">
                <i className="fa-solid fa-bolt me-1"></i> {t('designer.urgent')}
              </span>
            )}
            {job.hasVoice && (
              <span className="rounded-lg bg-violet-pink/15 px-2.5 py-1 font-semibold text-violet-light">
                <i className="fa-solid fa-microphone me-1"></i> {t('designer.hasVoice')}
              </span>
            )}
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <div>
            <div className="text-[10px] text-mist">{t('designer.payout')}</div>
            <div className="text-lg font-bold text-violet text-glow">{money(job.payout)}</div>
          </div>
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => onAccept(job.id)} className="btn-violet px-4 py-2.5 text-xs">
            <i className="fa-solid fa-hand-pointer"></i> {t('designer.accept')}
          </motion.button>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}

export default function JobBoard() {
  const navigate = useNavigate();
  const { designer, acceptJob } = useAppStore();
  const { t, m, path, money } = useI18n();
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? designer.jobs : designer.jobs.filter((j) => j.type === filter);

  const filters = (
    <LayoutGroup id="job-filters">
      <div className="flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-ink-2/80 p-1">
        {JOB_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cx('relative rounded-xl px-4 py-2 text-xs font-bold transition-colors', filter === f ? 'text-ink' : 'text-mist hover:text-white')}
          >
            {filter === f && (
              <motion.span layoutId="job-filter-pill" className="absolute inset-0 rounded-xl bg-violet shadow-violet-sm" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className="relative">{t(`designer.filters.${f}`)}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );

  return (
    <Page className="space-y-8">
      <SectionHeading kicker={t('designer.jobsKicker')} title={t('designer.jobsTitle')} sub={t('designer.jobsSub')} action={filters} />

      <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="col-span-full rounded-3xl border border-dashed border-white/15 py-14 text-center text-sm text-mist"
            >
              <i className="fa-regular fa-folder-open mb-3 block text-3xl text-white/30"></i>
              {t('designer.noJobs')}
            </motion.div>
          ) : (
            filtered.map((job) => <JobCard key={job.id} job={job} onAccept={acceptJob} />)
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {designer.accepted.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="border-t border-white/10 pt-8"
          >
            <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-white">
              <i className="fa-solid fa-briefcase text-violet"></i>
              {t('designer.currentTitle')}
            </h3>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence>
                {designer.accepted.map((job) => {
                  const copy = m.jobs[job.id];
                  return (
                    <motion.div
                      key={job.id}
                      layout
                      initial={{ opacity: 0, scale: 0.85, y: 30 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                      className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-violet/30 bg-violet/[0.05] p-5"
                    >
                      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-violet to-transparent"></div>
                      <div>
                        <div className="mb-3 flex items-center justify-between">
                          <span className="flex items-center gap-1.5 rounded-full bg-violet px-2.5 py-1 text-[11px] font-bold text-ink">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink"></span>
                            {t('designer.inProgress')}
                          </span>
                          <span className="text-xs font-bold text-white">{money(job.payout)}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white">{copy.title}</h4>
                        <p className="mt-1 text-xs text-mist">
                          {copy.brand} • {t('designer.deliveryIn', { deadline: copy.deadline })}
                        </p>
                      </div>
                      <button onClick={() => navigate(path('/project'))} className="btn-ghost mt-5 w-full py-2.5 text-xs hover:bg-violet hover:text-ink">
                        {t('designer.openRoom')}
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </Page>
  );
}
