import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useI18n } from '../i18n/I18nProvider';
import { CLIENT_TABS, DESIGNER_TABS, modeFromRoute } from '../routes';
import { cx } from '../lib/format';
import { ForwardArrow, Logo } from './ui';

const pillSpring = { type: 'spring', stiffness: 420, damping: 34 };

const Divider = ({ from = 'lg:block' }) => <span className={cx('hidden h-8 w-px bg-white/15', from)} aria-hidden="true" />;

function NavTabs({ tabs, route, path, t, className }) {
  return (
    <LayoutGroup id="subnav">
      <nav className={cx('no-scrollbar flex items-center gap-1 overflow-x-auto', className)}>
        {tabs.map((tab) => {
          const active = route === tab.route;
          return (
            <Link
              key={tab.route}
              to={path(tab.route)}
              aria-current={active ? 'page' : undefined}
              className={cx(
                'relative flex items-center gap-2.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors 2xl:px-3.5 2xl:text-[1.05rem]',
                active ? 'text-white' : 'text-white/70 hover:text-white'
              )}
            >
              {active && (
                <motion.span
                  layoutId="subnav-underline"
                  transition={pillSpring}
                  className="absolute inset-x-3 -bottom-0.5 2xl:inset-x-3.5 h-0.5 rounded-full bg-gradient-to-r from-violet-deep to-violet-pink"
                />
              )}
              <i className={cx('fa-solid relative text-[0.95em]', tab.icon)}></i>
              <span className="relative">{t(tab.label)}</span>
            </Link>
          );
        })}
      </nav>
    </LayoutGroup>
  );
}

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

  // Publish the header's height as --header-h so pinned sections can sit right under it.
  const headerRef = useRef(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const modes = [
    { id: 'client', icon: 'fa-briefcase', label: t('nav.clientMode') },
    { id: 'designer', icon: 'fa-pen', label: t('nav.designerMode') },
  ];

  const navProps = { tabs, route, path, t };

  return (
    <header
      ref={headerRef}
      className={cx(
        'sticky top-0 z-40 border-b transition-all duration-300',
        scrolled ? 'border-white/10 bg-ink/85 shadow-[0_10px_30px_-15px_rgba(0,0,0,.8)] backdrop-blur-md' : 'border-transparent bg-ink'
      )}
    >
      <div className="container-site">
        <div className="flex items-center justify-between gap-3 py-3 lg:gap-5 lg:py-4">
          <div className="flex items-center gap-4 2xl:gap-8">
            <Link to={path('/')} aria-label={t('brand.name')} className="shrink-0">
              <Logo />
            </Link>
            <Divider from="min-[1340px]:block" />
            <NavTabs {...navProps} className="hidden min-[1340px]:flex" />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 2xl:gap-5">
            <Divider from="min-[1340px]:block" />

            {/* Mode switcher with sliding pill */}
            <LayoutGroup id="mode">
              <div className="flex items-center rounded-full border border-white/20 bg-ink-3/70 p-1">
                {modes.map((md) => {
                  const active = mode === md.id;
                  return (
                    <button
                      key={md.id}
                      onClick={() => navigate(path(lastRoute.current[md.id]))}
                      aria-pressed={active}
                      className={cx(
                        'relative flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-colors sm:px-4 sm:text-sm',
                        active ? 'text-ink' : 'text-white/85 hover:text-white'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="mode-pill"
                          transition={pillSpring}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-light to-violet shadow-violet"
                        />
                      )}
                      <i className={`fa-solid ${md.icon} relative text-[0.9em]`}></i>
                      <span className="relative hidden sm:inline">{md.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <Divider />

            {/* Language switch */}
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={switchLang}
              title={t('nav.otherLang')}
              className="flex h-10 items-center gap-2 rounded-full px-2 whitespace-nowrap text-base font-semibold text-white transition-colors hover:text-violet-light sm:text-lg"
            >
              <i className="fa-solid fa-globe text-[0.95em]"></i>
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

            <Link to={path('/brief')} className="btn-brand group hidden h-11 whitespace-nowrap rounded-full px-5 text-base lg:inline-flex">
              {t('nav.startProject')}
              <ForwardArrow className="text-sm transition-transform duration-300 group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Below 1340px the tabs get their own scrollable row */}
        <NavTabs {...navProps} className="-mx-1 pb-2 min-[1340px]:hidden" />
      </div>
    </header>
  );
}
