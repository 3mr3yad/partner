import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CLIENT_TABS, DESIGNER_TABS, modeFromPath } from '../routes';
import { cx } from '../lib/format';

const MODE_ACTIVE = 'px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-2 bg-teal text-white shadow';
const MODE_IDLE = 'px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-2 text-slate-300 hover:text-white';

const TAB_BASE = 'subnav-btn px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition';
const TAB_ACTIVE = 'bg-white/15 text-white';
const TAB_IDLE = 'text-slate-300 hover:bg-white/10';

export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mode = modeFromPath(pathname);

  // Remember the last tab of each mode so switching modes returns you
  // to where you were (the original kept hidden views alive in the DOM).
  const lastPath = useRef({ client: '/', designer: '/designer' });
  useEffect(() => {
    lastPath.current[mode] = pathname;
  }, [mode, pathname]);

  const tabs = mode === 'client' ? CLIENT_TABS : DESIGNER_TABS;

  return (
    <header className="sticky top-0 z-40 bg-navy text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between py-3 gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 rounded-xl bg-teal flex items-center justify-center shadow-inner">
              <i className="fa-solid fa-crop-simple text-white text-lg"></i>
            </div>
            <div>
              <div className="font-extrabold text-lg leading-tight tracking-wide">
                فريم <span className="text-teal-light font-normal text-sm">| Frame</span>
              </div>
              <div className="text-[11px] text-slate-300">منصة خدمات الميديا والتصميم المُدارة</div>
            </div>
          </div>

          {/* Prominent Mode Switcher */}
          <div className="bg-navy-dark p-1 rounded-xl flex items-center border border-slate-700/70">
            <button
              onClick={() => navigate(lastPath.current.client)}
              className={mode === 'client' ? MODE_ACTIVE : MODE_IDLE}
            >
              <i className="fa-solid fa-briefcase"></i>
              <span>وضع العميل</span>
            </button>
            <button
              onClick={() => navigate(lastPath.current.designer)}
              className={mode === 'designer' ? MODE_ACTIVE : MODE_IDLE}
            >
              <i className="fa-solid fa-pen-nib"></i>
              <span>وضع المصمم / المونتير</span>
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <nav className="flex items-center gap-2 border-t border-slate-700/60 py-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = pathname === tab.path;
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={cx(TAB_BASE, active ? TAB_ACTIVE : TAB_IDLE, tab.badge && 'flex items-center gap-1.5')}
              >
                {tab.badge ? (
                  <>
                    <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
                    <span className="bg-teal text-white text-[10px] px-1.5 py-0.5 rounded-full">{tab.badge}</span>
                  </>
                ) : (
                  <>
                    <i className={`fa-solid ${tab.icon} ml-1.5`}></i> {tab.label}
                  </>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
