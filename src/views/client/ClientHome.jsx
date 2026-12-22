import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppStore } from '../../store/AppStore';
import { useI18n } from '../../i18n/I18nProvider';
import { PACKAGES } from '../../data/content';
import { cx } from '../../lib/format';
import { EASE, fadeUp, inView, popIn, stagger } from '../../lib/motion';
import { CountUp, ForwardArrow, Page, SectionHeading, SpotlightCard } from '../../components/ui';
import Hero from './hero/Hero';
import ServicesShowcase from './services/ServicesShowcase';
import Ribbons from './Ribbons';


/* ---------- Packages ---------- */
function PackageFeatures({ features, featured }) {
  return (
    <ul className="mb-6 space-y-3 text-sm">
      {features.map((f) => (
        <li key={f} className={cx('flex items-center gap-2.5', featured ? 'text-white' : 'text-mist')}>
          <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-md text-[10px]', featured ? 'bg-violet text-ink' : 'bg-violet/15 text-violet')}>
            <i className="fa-solid fa-check"></i>
          </span>
          {f}
        </li>
      ))}
    </ul>
  );
}

function Packages({ onSelect }) {
  const { t, m } = useI18n();
  return (
    <section id="packages-section" className="scroll-mt-36">
      <SectionHeading center kicker={t('home.packagesKicker')} title={t('home.packagesTitle')} sub={t('home.packagesSub')} />
      <motion.div variants={stagger(0.1)} {...inView} className="grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-4">
        {PACKAGES.map((pkg) => {
          const copy = m.packages[pkg.id];
          const price = (
            <div className="mb-5 mt-3 flex items-baseline gap-1.5">
              <CountUp value={pkg.price} className="text-3xl font-bold text-white" />
              <span className="text-xs font-semibold text-mist">{pkg.perMonth ? t('common.perMonth') : t('common.currency')}</span>
            </div>
          );

          if (pkg.featured) {
            return (
              <motion.div key={pkg.id} variants={popIn} className="relative overflow-hidden rounded-3xl p-[1.5px] shadow-violet">
                {/* Rotating brand-gradient border */}
                <div className="absolute inset-[-120%] animate-spin-slow bg-[conic-gradient(from_0deg,#B651FC,#7E1CFC,#EB87FC,#B651FC)]"></div>
                <div className="relative flex h-full flex-col justify-between rounded-[calc(1.5rem-1.5px)] bg-ink-3 p-6">
                  <span className="absolute end-4 top-4 flex items-center gap-1 rounded-full bg-violet px-3 py-1 text-[11px] font-bold text-ink shadow-violet-sm">
                    <i className="fa-solid fa-fire"></i> {t('home.popular')}
                  </span>
                  <div>
                    <div className="mb-1 text-xs font-bold text-violet">{copy.category}</div>
                    <h3 className="text-lg font-bold text-white">{copy.name}</h3>
                    {price}
                    <PackageFeatures features={copy.features} featured />
                  </div>
                  <button onClick={() => onSelect(pkg)} className="btn-violet w-full py-3 text-sm">
                    {t('home.orderPackageNow')}
                  </button>
                </div>
              </motion.div>
            );
          }

          return (
            <motion.div key={pkg.id} variants={fadeUp}>
              <SpotlightCard className="card flex h-full flex-col justify-between p-6 transition-colors hover:border-white/20">
                <div>
                  <div className="mb-1 text-xs font-bold text-violet">{copy.category}</div>
                  <h3 className="text-lg font-bold text-white">{copy.name}</h3>
                  {price}
                  <PackageFeatures features={copy.features} />
                </div>
                <button onClick={() => onSelect(pkg)} className="btn-ghost w-full py-3 text-sm hover:bg-violet hover:text-ink">
                  {t('home.orderPackage')}
                </button>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}

/* ---------- How it works ---------- */
function HowItWorks() {
  const { t, m } = useI18n();
  return (
    <section className="card cv-auto relative overflow-hidden p-6 sm:p-10">
      <div className="bg-dots absolute inset-0 opacity-60"></div>
      <div className="relative">
        <SectionHeading center kicker={t('home.howKicker')} title={t('home.howTitle')} />
        <div className="relative grid gap-10 md:grid-cols-3">
          {/* Connector line that draws on scroll */}
          <motion.div
            className="absolute inset-x-[16%] top-8 hidden h-0.5 origin-right bg-gradient-to-l from-violet via-violet to-violet-pink ltr:origin-left ltr:bg-gradient-to-r md:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1.4, ease: 'easeInOut', delay: 0.2 }}
          />
          {m.home.steps.map((s, i) => (
            <motion.div
              key={s.title}
              className="relative space-y-3 text-center"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.25, ease: EASE }}
            >
              <motion.div
                whileHover={{ rotate: 0, scale: 1.08 }}
                className={cx(
                  'mx-auto grid h-16 w-16 rotate-6 place-items-center rounded-2xl text-xl font-bold',
                  i === 1 ? 'bg-violet text-ink shadow-violet' : 'border border-violet/40 bg-ink-3 text-violet'
                )}
              >
                <span className="-rotate-6">{i + 1}</span>
              </motion.div>
              <h3 className="font-bold text-white">{s.title}</h3>
              <p className="mx-auto max-w-xs text-sm leading-relaxed text-mist">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Closing CTA ---------- */
function CtaBand({ onStart }) {
  const { t } = useI18n();
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: EASE }}
      className="cv-auto relative overflow-hidden rounded-[2rem] border border-violet/30 bg-gradient-to-br from-ink-3 via-ink-2 to-ink p-8 text-center sm:p-14"
    >
      <div className="bg-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"></div>
      <div className="absolute -top-20 start-0 end-0 mx-auto h-56 w-[28rem] animate-blob rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,0.25),rgba(182,81,252,0.125)_45%,transparent)]"></div>
      <div className="relative space-y-5">
        <motion.div
          animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-violet text-2xl text-ink shadow-violet"
        >
          <i className="fa-solid fa-lightbulb"></i>
        </motion.div>
        <h2 className="text-2xl font-bold text-white sm:text-4xl">
          {t('home.ctaTitle')}{' '}
          <span dir="ltr" className="text-violet text-glow">
            idea<sup>2</sup>
          </span>
        </h2>
        <p className="mx-auto max-w-xl text-mist">{t('home.ctaDesc')}</p>
        <button onClick={onStart} className="btn-violet group px-8 py-4 text-base">
          {t('home.ctaBtn')}
          <ForwardArrow className="transition-transform duration-300 group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
        </button>
      </div>
    </motion.section>
  );
}

export default function ClientHome() {
  const navigate = useNavigate();
  const { path } = useI18n();
  const { startBriefWithService, selectPackage } = useAppStore();

  const startBrief = (service = 'reels') => {
    startBriefWithService(service);
    navigate(path('/brief'));
  };
  const orderPackage = (pkg) => {
    selectPackage(pkg);
    navigate(path('/brief'));
  };

  return (
    <Page className="space-y-16 sm:space-y-24">
      <Hero onStart={() => startBrief('reels')} />
      <Ribbons />
      <ServicesShowcase onOrder={startBrief} />
      <Packages onSelect={orderPackage} />
      <HowItWorks />
      <CtaBand onStart={() => startBrief('reels')} />
    </Page>
  );
}
