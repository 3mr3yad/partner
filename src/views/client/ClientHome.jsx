import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../../store/AppStore';
import { useI18n } from '../../i18n/I18nProvider';
import { HIGHLIGHTS, PACKAGES, SERVICES } from '../../data/content';
import { cx } from '../../lib/format';
import { EASE, fadeUp, inView, popIn, stagger } from '../../lib/motion';
import { CountUp, ForwardArrow, Page, SectionHeading, SpotlightCard } from '../../components/ui';

/* ---------- Hero ---------- */
function RotatingWords({ words }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % words.length), 2800);
    return () => clearInterval(id);
  }, [words.length]);

  return (
    <span className="relative block min-h-[2.5em] sm:min-h-[1.25em]">
      <AnimatePresence mode="wait">
        <motion.span
          key={`${words[i]}`}
          className="block text-neon-gradient"
          initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -30, filter: 'blur(8px)' }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function FloatingSquares() {
  const squares = [
    { c: 'top-10 end-[8%] h-12 w-12 border-neon/40', d: 14 },
    { c: 'bottom-16 end-[30%] h-8 w-8 border-electric/50', d: 10 },
    { c: 'top-1/3 start-[45%] h-6 w-6 border-white/20', d: 12 },
    { c: 'bottom-8 start-[6%] h-10 w-10 border-neon/25', d: 16 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
      {squares.map((s, i) => (
        <motion.div
          key={i}
          className={cx('absolute rounded-lg border-2', s.c)}
          animate={{ rotate: [0, 90, 180, 270, 360], y: [0, -18, 0, 18, 0] }}
          transition={{ duration: s.d, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  );
}

function HeroMock() {
  const { t } = useI18n();
  return (
    <div className="relative h-[400px]" aria-hidden="true">
      {/* Main project card */}
      <motion.div
        className="absolute inset-x-4 top-8"
        initial={{ opacity: 0, y: 50, rotate: -6 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{ delay: 0.35, duration: 0.9, ease: EASE }}
      >
        <div className="animate-float rounded-3xl border border-white/10 bg-night-2/90 p-5 shadow-2xl backdrop-blur-xl">
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-neon to-electric font-bold text-night">
              {t('home.mock.designer').charAt(0)}
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold text-white">{t('home.mock.designer')}</div>
              <div className="text-[11px] text-mist">{t('home.mock.role')}</div>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-neon/10 px-2 py-1 text-[10px] font-bold text-neon">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon"></span> Live
            </span>
          </div>

          <div className="relative mb-4 grid h-32 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-night-4 via-night-3 to-electric/40">
            <div className="watermark-overlay absolute inset-0"></div>
            <div className="absolute inset-x-0 h-10 animate-scan bg-gradient-to-b from-transparent via-neon/20 to-transparent"></div>
            <span className="relative grid h-12 w-12 place-items-center rounded-full bg-white/10 backdrop-blur">
              <span className="absolute inset-0 animate-ping rounded-full bg-neon/30"></span>
              <i className="fa-solid fa-play relative text-white"></i>
            </span>
          </div>

          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-bold text-white">{t('home.mock.project')}</span>
            <span className="text-mist">{t('home.mock.progress')}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-electric to-neon"
              initial={{ width: '0%' }}
              animate={{ width: '78%' }}
              transition={{ delay: 1, duration: 1.6, ease: EASE }}
            />
          </div>
          <div className="mt-3 text-[11px] text-mist">
            <i className="fa-solid fa-eye me-1 text-neon"></i> {t('home.mock.status')}
          </div>
        </div>
      </motion.div>

      {/* Approved notification */}
      <motion.div
        className="absolute -bottom-2 start-0"
        initial={{ opacity: 0, scale: 0.6, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.4, type: 'spring', stiffness: 220, damping: 16 }}
      >
        <div className="flex animate-float items-center gap-3 rounded-2xl border border-neon/30 bg-night-3/95 px-4 py-3 shadow-neon [animation-delay:-3s]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-neon text-night">
            <i className="fa-solid fa-check-double"></i>
          </span>
          <div>
            <div className="text-xs font-bold text-white">{t('home.mock.approved')}</div>
            <div className="text-[10px] text-mist">{t('home.mock.released')}</div>
          </div>
        </div>
      </motion.div>

      {/* Chat bubble */}
      <motion.div
        className="absolute end-0 top-0"
        initial={{ opacity: 0, scale: 0.6, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.8, type: 'spring', stiffness: 220, damping: 16 }}
      >
        <div className="animate-float rounded-2xl rounded-se-none bg-electric px-4 py-2.5 text-xs font-bold text-white shadow-blue [animation-delay:-1.5s]">
          {t('home.mock.message')}
        </div>
      </motion.div>
    </div>
  );
}

function Hero({ onStart }) {
  const { t, m } = useI18n();
  const scrollToPackages = (e) => {
    e.preventDefault();
    document.getElementById('packages-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-night-2 px-6 py-12 shadow-2xl sm:px-12 sm:py-16">
      {/* Background layers */}
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"></div>
      <div className="absolute -top-24 -start-24 h-96 w-96 animate-blob rounded-full bg-neon/20 blur-3xl"></div>
      <div className="absolute -end-20 top-1/3 h-80 w-80 animate-blob rounded-full bg-electric/30 blur-3xl [animation-delay:-5s]"></div>
      <div className="absolute -bottom-24 start-1/3 h-72 w-72 animate-blob rounded-full bg-cyan-400/15 blur-3xl [animation-delay:-9s]"></div>
      <FloatingSquares />

      <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
        <motion.div className="space-y-6 lg:col-span-7" variants={stagger(0.12)} initial="hidden" animate="show">
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur sm:text-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-neon"></span>
            </span>
            {t('home.badge')}
          </motion.div>

          <motion.h1 variants={fadeUp} className="text-3xl font-bold leading-tight text-white sm:text-5xl">
            {t('home.heroLine1')}
            <RotatingWords words={m.home.heroRotating} />
          </motion.h1>

          <motion.p variants={fadeUp} className="text-lg font-semibold text-white/80">
            {t('home.heroLine2')}
          </motion.p>

          <motion.p variants={fadeUp} className="max-w-xl text-sm leading-relaxed text-mist sm:text-base">
            {t('home.heroDesc')}
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-3 pt-2">
            <button onClick={onStart} className="btn-neon group px-6 py-3.5 text-sm sm:text-base">
              <i className="fa-solid fa-rocket transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-12"></i>
              {t('home.ctaPrimary')}
            </button>
            <a href="#packages-section" onClick={scrollToPackages} className="btn-ghost px-6 py-3.5 text-sm sm:text-base">
              <i className="fa-solid fa-tags text-neon"></i>
              {t('home.ctaSecondary')}
            </a>
          </motion.div>
        </motion.div>

        <div className="hidden md:block lg:col-span-5">
          <HeroMock />
        </div>
      </div>

      {/* Highlights with count-up */}
      <motion.div
        variants={stagger(0.1, 0.4)}
        initial="hidden"
        animate="show"
        className="relative z-10 mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 lg:grid-cols-4"
      >
        {HIGHLIGHTS.map((h) => (
          <motion.div key={h.id} variants={fadeUp}>
            <div className="text-3xl font-bold text-white sm:text-4xl">
              <CountUp value={h.value} />
              <span className="text-neon text-glow">{m.home.highlights[h.id].suffix}</span>
            </div>
            <div className="mt-1 text-xs text-mist sm:text-sm">{m.home.highlights[h.id].label}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ---------- Marquee ---------- */
function Marquee() {
  const { m } = useI18n();
  const items = [...m.home.marquee, ...m.home.marquee];
  return (
    <div className="relative -mx-4 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] sm:mx-0">
      <div className="flex w-max animate-marquee gap-10 rtl:animate-marquee-rtl hover:[animation-play-state:paused]">
        {items.map((x, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-xl font-bold text-white/80 sm:text-3xl">
            {x}
            <i className="fa-solid fa-square text-[10px] text-neon shadow-neon-sm"></i>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Services ---------- */
function Services({ onStart }) {
  const { t } = useI18n();
  return (
    <section>
      <SectionHeading kicker={t('home.servicesKicker')} title={t('home.servicesTitle')} sub={t('home.servicesSub')} />
      <motion.div variants={stagger(0.1)} {...inView} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((s) => (
          <motion.div key={s.id} variants={fadeUp}>
            <SpotlightCard
              onClick={() => onStart(s.id)}
              className="card group h-full cursor-pointer p-6 transition-colors hover:border-neon/40"
            >
              <div
                className={`mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${s.tint} text-xl text-night shadow-neon-sm transition-transform duration-500 group-hover:rotate-[10deg] group-hover:scale-110`}
              >
                <i className={`fa-solid ${s.icon}`}></i>
              </div>
              <h3 className="mb-2 text-lg font-bold text-white">{t(`services.${s.id}.title`)}</h3>
              <p className="mb-5 text-sm leading-relaxed text-mist">{t(`services.${s.id}.desc`)}</p>
              <span className="inline-flex items-center gap-2 text-sm font-bold text-neon">
                {t('home.orderNow')}
                <ForwardArrow className="text-xs transition-transform duration-300 group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
              </span>
            </SpotlightCard>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ---------- Packages ---------- */
function PackageFeatures({ features, featured }) {
  return (
    <ul className="mb-6 space-y-3 text-sm">
      {features.map((f) => (
        <li key={f} className={cx('flex items-center gap-2.5', featured ? 'text-white' : 'text-mist')}>
          <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-md text-[10px]', featured ? 'bg-neon text-night' : 'bg-neon/15 text-neon')}>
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
              <motion.div key={pkg.id} variants={popIn} className="relative overflow-hidden rounded-3xl p-[1.5px] shadow-neon">
                {/* Rotating neon border */}
                <div className="absolute inset-[-120%] animate-spin-slow bg-[conic-gradient(from_0deg,#39FF88,#3D7BFF,#22E1FF,#39FF88)]"></div>
                <div className="relative flex h-full flex-col justify-between rounded-[calc(1.5rem-1.5px)] bg-night-3 p-6">
                  <span className="absolute end-4 top-4 flex items-center gap-1 rounded-full bg-neon px-3 py-1 text-[11px] font-bold text-night shadow-neon-sm">
                    <i className="fa-solid fa-fire"></i> {t('home.popular')}
                  </span>
                  <div>
                    <div className="mb-1 text-xs font-bold text-neon">{copy.category}</div>
                    <h3 className="text-lg font-bold text-white">{copy.name}</h3>
                    {price}
                    <PackageFeatures features={copy.features} featured />
                  </div>
                  <button onClick={() => onSelect(pkg)} className="btn-neon w-full py-3 text-sm">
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
                  <div className="mb-1 text-xs font-bold text-neon">{copy.category}</div>
                  <h3 className="text-lg font-bold text-white">{copy.name}</h3>
                  {price}
                  <PackageFeatures features={copy.features} />
                </div>
                <button onClick={() => onSelect(pkg)} className="btn-ghost w-full py-3 text-sm hover:bg-neon hover:text-night">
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
    <section className="card relative overflow-hidden p-6 sm:p-10">
      <div className="bg-dots absolute inset-0 opacity-60"></div>
      <div className="relative">
        <SectionHeading center kicker={t('home.howKicker')} title={t('home.howTitle')} />
        <div className="relative grid gap-10 md:grid-cols-3">
          {/* Connector line that draws on scroll */}
          <motion.div
            className="absolute inset-x-[16%] top-8 hidden h-0.5 origin-right bg-gradient-to-l from-neon via-cyan-300 to-electric ltr:origin-left ltr:bg-gradient-to-r md:block"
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
                  i === 1 ? 'bg-neon text-night shadow-neon' : 'border border-neon/40 bg-night-3 text-neon'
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
      className="relative overflow-hidden rounded-[2rem] border border-neon/30 bg-gradient-to-br from-night-3 via-night-2 to-night p-8 text-center sm:p-14"
    >
      <div className="bg-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"></div>
      <div className="absolute -top-20 start-0 end-0 mx-auto h-56 w-[28rem] animate-blob rounded-full bg-neon/25 blur-3xl"></div>
      <div className="relative space-y-5">
        <motion.div
          animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-neon text-2xl text-night shadow-neon"
        >
          <i className="fa-solid fa-lightbulb"></i>
        </motion.div>
        <h2 className="text-2xl font-bold text-white sm:text-4xl">
          {t('home.ctaTitle')}{' '}
          <span dir="ltr" className="text-neon text-glow">
            idea<sup>2</sup>
          </span>
        </h2>
        <p className="mx-auto max-w-xl text-mist">{t('home.ctaDesc')}</p>
        <button onClick={onStart} className="btn-neon group px-8 py-4 text-base">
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
      <Marquee />
      <Services onStart={startBrief} />
      <Packages onSelect={orderPackage} />
      <HowItWorks />
      <CtaBand onStart={() => startBrief('reels')} />
    </Page>
  );
}
