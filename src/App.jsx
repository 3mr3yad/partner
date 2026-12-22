import { useEffect } from 'react';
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
import SmartBrief from './views/client/SmartBrief';
import ProjectRoom from './views/client/ProjectRoom';
import JobBoard from './views/designer/JobBoard';
import Wallet from './views/designer/Wallet';
import Onboarding from './views/designer/Onboarding';

/** "/" and unknown languages redirect to the visitor's preferred language. */
function LangGate({ children }) {
  const { lang } = useParams();
  if (!LANGS.includes(lang)) return <Navigate to={`/${preferredLang()}`} replace />;
  return children;
}

const gate = (el) => <LangGate>{el}</LangGate>;

export default function App() {
  const location = useLocation();
  const { route } = useI18n();
  const { project } = useAppStore();

  useEffect(() => {
    startSmoothScroll();
    return stopSmoothScroll;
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
