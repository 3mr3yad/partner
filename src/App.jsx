import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import RatingModal from './components/RatingModal';
import WithdrawModal from './components/WithdrawModal';
import ClientHome from './views/client/ClientHome';
import SmartBrief from './views/client/SmartBrief';
import ProjectRoom from './views/client/ProjectRoom';
import JobBoard from './views/designer/JobBoard';
import Wallet from './views/designer/Wallet';
import Onboarding from './views/designer/Onboarding';

export default function App() {
  const { pathname } = useLocation();

  // Same behaviour as the original: every view switch scrolls smoothly to top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <>
      <ToastContainer />
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Routes>
          {/* Client mode */}
          <Route path="/" element={<ClientHome />} />
          <Route path="/brief" element={<SmartBrief />} />
          <Route path="/project" element={<ProjectRoom />} />
          {/* Designer / editor mode */}
          <Route path="/designer" element={<JobBoard />} />
          <Route path="/designer/wallet" element={<Wallet />} />
          <Route path="/designer/join" element={<Onboarding />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <RatingModal />
      <WithdrawModal />
      <Footer />
    </>
  );
}
