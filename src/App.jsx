import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import RatingModal from './components/RatingModal';
import WithdrawModal from './components/WithdrawModal';
import { Confetti, ScrollProgress } from './components/ui';
import { LANGS, preferredLang, useI18n } from './i18n/I18nProvider';
import { useAppStore } from './store/AppStore';
import { smoothScrollTo, startSmoothScroll, stopSmoothScroll } from './lib/smoothScroll';
import ClientHome from './views/client/ClientHome';

// The home page ships in the main bundle; every other page is its own chunk, fetched in the
// background once the home page is up so that opening one is still instant.
const pages = {
  brief: () => import('./views/client/SmartBrief'),
  project: () => import('./views/client/ProjectRoom'),
  jobs: () => import('./views/designer/JobBoard'),
  wallet: () => import('./views/designer/Wallet'),
  join: () => import('./views/designer/Onboarding'),
};
const SmartBrief = lazy(pages.brief);
const ProjectRoom = lazy(pages.project);
const JobBoard = lazy(pages.jobs);
const Wallet = lazy(pages.wallet);
const Onboarding = lazy(pages.join);

function prefetchPages() {
  const run = () => Object.values(pages).forEach((load) => load().catch(() => {}));
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 2500);
}

/** "/" and unknown languages redirect to English. */
function LangGate({ children }) {
  const { lang } = useParams();
  if (!LANGS.includes(lang)) return <Navigate to={`/${preferredLang()}`} replace />;
  return children;
}

const gate = (el) => (
  <LangGate>
    <Suspense fallback={<div className="min-h-[70vh]" />}>{el}</Suspense>
  </LangGate>
);

export default function App() {
  const location = useLocation();
  const { route } = useI18n();
  const { project } = useAppStore();

  useEffect(() => {
    startSmoothScroll();
    // Tell the preloader in index.html that the app has painted.
    requestAnimationFrame(() => window.__ideaReady?.());
    const t = setTimeout(prefetchPages, 1500);
    return () => {
      clearTimeout(t);
      stopSmoothScroll();
    };
  }, []);

  useEffect(() => {
    smoothScrollTo(0);
  }, [route]);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <ToastContainer />
      <Header />

      <main className="container-site flex-1 py-6 sm:py-10">
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Navigate to={`/${preferredLang()}`} replace />} />
            <Route path="/:lang" element={gate(<ClientHome />)} />
            <Route path="/:lang/brief" element={gate(<SmartBrief />)} />
            <Route path="/:lang/project" element={gate(<ProjectRoom />)} />
            <Route path="/:lang/designer" element={gate(<JobBoard />)} />
            <Route path="/:lang/designer/wallet" element={gate(<Wallet />)} />
            <Route path="/:lang/designer/join" element={gate(<Onboarding />)} />
            <Route path="*" element={<Navigate to={`/${preferredLang()}`} replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      <RatingModal />
      <WithdrawModal />
      <Confetti trigger={project.celebrate} />
      <Footer />
    </MotionConfig>
  );
}
