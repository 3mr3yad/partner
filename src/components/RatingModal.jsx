import { useAppStore } from '../store/AppStore';

export default function RatingModal() {
  const { project, setRating, closeRatingModal } = useAppStore();
  if (!project.ratingOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-4" role="dialog" aria-modal="true">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl">
          <i className="fa-solid fa-award"></i>
        </div>
        <h3 className="text-lg font-extrabold text-navy">تم اعتماد التصميم بنجاح!</h3>
        <p className="text-xs text-slate-500">
          تم فتح تحميل النسخة النظيفة بدون علامة مائية، وتحويل الأرباح للمتخصص. كيف كانت تجربتك؟
        </p>
        <div className="flex justify-center gap-2 text-2xl text-slate-300">
          {[1, 2, 3, 4, 5].map((n) => (
            <i
              key={n}
              onClick={() => setRating(n)}
              className={`fa-solid fa-star cursor-pointer hover:text-amber-400 transition ${
                project.rating ? (n <= project.rating ? 'text-amber-400' : 'text-slate-300') : ''
              }`}
            ></i>
          ))}
        </div>
        <button onClick={closeRatingModal} className="w-full bg-teal hover:bg-teal-light text-white font-bold py-2.5 rounded-xl text-sm">
          إرسال التقييم وإغلاق
        </button>
      </div>
    </div>
  );
}
