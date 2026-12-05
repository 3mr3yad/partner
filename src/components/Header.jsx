import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useI18n } from '../i18n/I18nProvider';
import { CLIENT_TABS, DESIGNER_TABS, modeFromRoute } from '../routes';
import { cx } from '../lib/format';
import { ForwardArrow, Logo } from './ui';

const pillSpring = { type: 'spring', stiffness: 420, damping: 34 };

export default function Header() {
  const navigate = useNavigate();
  const { t, path, route, switchLang, lang } = useI18n();
  const mode = modeFromRoute(route);
  const tabs = mode === 'client' ? CLIENT_TABS : DESIGNER_TABS;

  // Remember the last tab of each mode so switching modes returns you there.
  const lastRoute = useRef({ client: '/', designer: '/designer' });
  useEffect(() => {
    lastRoute.current[mode] = route;
  }, [mode, route]);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const modes = [
    { id: 'client', icon: 'fa-briefcase', label: t('nav.clientMode') },
    { id: 'designer', icon: 'fa-pen-nib', label: t('nav.designerMode') },
  ];

  return (
    <header
      className={cx(
        'sticky top-0 z-40 border-b transition-all duration-300',
        scrolled ? 'border-white/10 bg-night/80 shadow-[0_10px_30px_-15px_rgba(0,0,0,.8)] backdrop-blur-xl' : 'border-transparent bg-night/40 backdrop-blur'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <Link to={path('/')} aria-label="idea²">
            <Logo />
          </Link>

          <div className="flex items-center gap-2">
            {/* Mode switcher with sliding neon pill */}
            <LayoutGroup id="mode">
              <div className="flex items-center rounded-2xl border border-white/10 bg-night-2/80 p-1">
                {modes.map((md) => {
                  const active = mode === md.id;
                  return (
                    <button
                      key={md.id}
                      onClick={() => navigate(path(lastRoute.current[md.id]))}
                      className={cx(
                        'relative flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors sm:px-4 sm:text-sm',
                        active ? 'text-night' : 'text-mist hover:text-white'
                      )}
                    >
                      {active && (
                        <motion.span layoutId="mode-pill" transition={pillSpring} className="absolute inset-0 rounded-xl bg-neon shadow-neon-sm" />
                      )}
                      <i className={`fa-solid ${md.icon} relative`}></i>
                      <span className="relative">{md.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            {/* Language switch */}
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={switchLang}
              title={t('nav.otherLang')}
              className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-night-2/80 px-3 text-sm font-bold text-white transition-colors hover:border-neon/50"
            >
              <i className="fa-solid fa-globe text-neon"></i>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={lang}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="hidden sm:inline"
                >
                  {t('nav.otherLang')}
                </motion.span>
              </AnimatePresence>
              <span className="sm:hidden">{t('nav.otherLangShort')}</span>
            </motion.button>

            <Link to={path('/brief')} className="btn-neon hidden h-10 px-4 text-sm lg:inline-flex">
              {t('nav.startProject')}
              <ForwardArrow className="text-xs" />
            </Link>
          </div>
        </div>

        {/* Sub-navigation with sliding pill */}
        <LayoutGroup id={`subnav-${mode}`}>
          <nav className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-3">
            {tabs.map((tab) => {
              const active = route === tab.route;
              return (
                <Link
                  key={tab.route}
                  to={path(tab.route)}
                  className={cx(
                    'relative flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
                    active ? 'text-white' : 'text-mist hover:text-white'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="subnav-pill"
                      transition={pillSpring}
                      className="absolute inset-0 rounded-xl border border-neon/30 bg-neon/10"
                    />
                  )}
                  <i className={cx('fa-solid relative', tab.icon, active && 'text-neon')}></i>
                  <span className="relative">{t(tab.label)}</span>
                  {tab.badge && (
                    <span className="relative flex items-center gap-1 rounded-full bg-neon px-1.5 py-0.5 text-[10px] font-bold text-night">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-night"></span>
                      {t(tab.badge)}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </LayoutGroup>
      </div>
    </header>
  );
}
