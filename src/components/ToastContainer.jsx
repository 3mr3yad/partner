import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../store/AppStore';
import { useI18n } from '../i18n/I18nProvider';

export default function ToastContainer() {
  const { toasts, dismissToast } = useAppStore();
  const { isRTL } = useI18n();

  return (
    <div className="fixed bottom-5 end-5 z-[70] flex w-[min(24rem,calc(100vw-2.5rem))] flex-col gap-2" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const success = toast.type === 'success';
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: isRTL ? -60 : 60, transition: { duration: 0.25 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              onClick={() => dismissToast(toast.id)}
              role="status"
              className="relative cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-ink-3/95 px-4 py-3 text-sm text-white shadow-2xl backdrop-blur"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${
                    success ? 'bg-violet text-ink shadow-violet-sm' : 'bg-violet-pink/20 text-violet-light'
                  }`}
                >
                  <i className={`fa-solid ${success ? 'fa-check' : 'fa-circle-info'}`}></i>
                </span>
                <span className="font-medium leading-snug">{toast.message}</span>
              </div>
              <motion.span
                className={`absolute bottom-0 start-0 h-0.5 w-full ${success ? 'bg-violet' : 'bg-violet-pink'} ${
                  isRTL ? 'origin-right' : 'origin-left'
                }`}
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 3.4, ease: 'linear' }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
