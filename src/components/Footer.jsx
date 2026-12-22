import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';
import { CLIENT_TABS, DESIGNER_TABS } from '../routes';
import { Logo } from './ui';

export default function Footer() {
  const { t, path, switchLang } = useI18n();

  return (
    <footer className="cv-auto relative mt-20 overflow-hidden border-t border-white/10 bg-ink-2/60">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet/60 to-transparent"></div>
      <div className="pointer-events-none absolute inset-x-0 -bottom-32 mx-auto h-64 w-[36rem] max-w-full rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,0.1),rgba(182,81,252,0.05)_45%,transparent)]"></div>

      <div className="container-site relative grid gap-10 py-12 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-mist">{t('footer.about')}</p>
          <a href="https://idea-square.com" className="inline-flex items-center gap-2 text-sm font-bold text-violet hover:text-violet-light" dir="ltr">
            <i className="fa-solid fa-globe"></i> idea-square.com
          </a>
        </div>

        <div className="md:col-span-3">
          <h4 className="mb-4 text-sm font-bold text-white">{t('footer.forClients')}</h4>
          <ul className="space-y-2.5 text-sm">
            {CLIENT_TABS.map((tab) => (
              <li key={tab.route}>
                <Link to={path(tab.route)} className="text-mist transition-colors hover:text-violet">
                  {t(tab.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-4 text-sm font-bold text-white">{t('footer.forCreators')}</h4>
          <ul className="space-y-2.5 text-sm">
            {DESIGNER_TABS.map((tab) => (
              <li key={tab.route}>
                <Link to={path(tab.route)} className="text-mist transition-colors hover:text-violet">
                  {t(tab.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-4 text-sm font-bold text-white">{t('footer.language')}</h4>
          <button onClick={switchLang} className="btn-ghost px-4 py-2 text-sm">
            <i className="fa-solid fa-globe text-violet"></i> {t('nav.otherLang')}
          </button>
        </div>
      </div>

      <div className="relative border-t border-white/5">
        <div className="container-site flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-mist">
          <span>{t('footer.rights')}</span>
          <span>{t('footer.demo')}</span>
        </div>
      </div>
    </footer>
  );
}
