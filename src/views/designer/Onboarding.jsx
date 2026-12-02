import { useAppStore } from '../../store/AppStore';

export default function Onboarding() {
  const { designer, submitOnboarding, resetOnboarding } = useAppStore();

  const onSubmit = (e) => {
    e.preventDefault();
    submitOnboarding();
  };

  return (
    <section className="max-w-2xl mx-auto">
      {!designer.onboardingSubmitted ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="mb-6">
            <span className="bg-teal-soft text-teal text-xs font-bold px-3 py-1 rounded-full">انضم لنخبة المصممين والمونتيرين</span>
            <h2 className="text-xl font-extrabold text-navy mt-2">تقديم طلب انضمام كمقدم خدمة</h2>
            <p className="text-xs text-slate-500 mt-1">نراجع معرض أعمالك خلال 24 ساعة لضمان أعلى جودة لعملاء المنصة</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">الاسم الكامل</label>
              <input
                type="text"
                required
                placeholder="مثال: كريم محمود"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal outline-none text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">التخصص الأساسي</label>
                <select className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal outline-none text-sm bg-white">
                  <option>فيديو إيديتور (مونتاج وريلز)</option>
                  <option>مصمم سوشيال ميديا</option>
                  <option>مصمم هوية بصرية ولوجو</option>
                  <option>موشن جرافيك</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">سنوات الخبرة</label>
                <select className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal outline-none text-sm bg-white">
                  <option>1 - 2 سنة</option>
                  <option>3 - 5 سنوات</option>
                  <option>أكثر من 5 سنوات</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">رابط معرض الأعمال (Behance / Dribbble / Google Drive)</label>
              <input
                type="url"
                required
                placeholder="https://behance.net/yourportfolio"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal outline-none text-sm"
              />
            </div>
            <label className="flex items-start gap-2.5 text-xs text-slate-600 pt-1">
              <input type="checkbox" required className="mt-0.5 accent-teal" />
              <span>أوافق على شروط المنصة، بما في ذلك عدم التواصل المباشر مع العملاء خارج المنصة والالتزام بمواعيد التسليم.</span>
            </label>
            <button type="submit" className="w-full bg-navy hover:bg-navy-light text-white font-bold py-3 rounded-xl text-sm shadow transition">
              إرسال الطلب للمراجعة
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-teal/40 p-8 text-center shadow-sm space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-teal-soft text-teal flex items-center justify-center text-3xl">
            <i className="fa-solid fa-user-clock"></i>
          </div>
          <h3 className="text-xl font-extrabold text-navy">حسابك قيد المراجعة من فريق الجودة!</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            شكراً لانضمامك إلى «فريم». يقوم فريق الجودة حالياً بمراجعة معرض أعمالك، وسنرسل لك إشعاراً فور تفعيل حسابك للبدء في
            استلام الطلبات.
          </p>
          <button onClick={resetOnboarding} className="text-teal font-bold text-xs underline">
            تقديم طلب آخر
          </button>
        </div>
      )}
    </section>
  );
}
