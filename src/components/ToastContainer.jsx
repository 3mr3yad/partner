import { useAppStore } from '../store/AppStore';

export default function ToastContainer() {
  const { toasts } = useAppStore();
  return (
    <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          style={{ opacity: t.leaving ? 0 : 1 }}
          className={`${t.type === 'success' ? 'bg-emerald-600' : 'bg-navy'} text-white text-xs font-bold px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 transition-all`}
        >
          <i className={`fa-solid ${t.type === 'success' ? 'fa-circle-check' : 'fa-circle-info'}`}></i>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
