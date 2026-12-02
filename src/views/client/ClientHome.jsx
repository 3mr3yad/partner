import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/AppStore';
import { HOW_IT_WORKS, PACKAGES, SERVICES } from '../../data/content';
import { fmt } from '../../lib/format';

export default function ClientHome() {
  const navigate = useNavigate();
  const { startBriefWithService, selectPackage } = useAppStore();

  const startBrief = (service) => {
    startBriefWithService(service);
    navigate('/brief');
  };

  const orderPackage = (pkg) => {
    selectPackage(pkg.name, pkg.price, pkg.service);
    navigate('/brief');
  };

  const scrollToPackages = (e) => {
    e.preventDefault();
    document.getElementById('packages-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="space-y-10">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-navy via-navy-light to-teal p-6 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border border-white/20">
            <i className="fa-solid fa-shield-halved text-teal-light"></i>
            <span>ضمان كامل لحقوقك المالية (Escrow) — لا يُحوّل المبلغ إلا بعد اعتمادك</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-snug">
            خدمات الميديا والتصميم لبراندك.. <br className="hidden sm:inline" />
            <span className="text-teal-light">بجودة مضمونة والتزام تام بالمواعيد</span>
          </h1>
          <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
            وفّر عناء البحث عن مصممين ومونتيرين موثوقين. اطلب خدمتك في دقيقتين عبر نموذج ذكي، وسنرشح لك أفضل متخصص مُعتمد
            لدينا مع متابعة كاملة حتى استلام ملفاتك.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => startBrief('reels')}
              className="bg-teal hover:bg-teal-light text-white font-bold px-6 py-3 rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <i className="fa-solid fa-rocket"></i>
              <span>اطلب خدمة الآن</span>
            </button>
            <a
              href="#packages-section"
              onClick={scrollToPackages}
              className="bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold px-6 py-3 rounded-xl transition flex items-center gap-2"
            >
              <i className="fa-solid fa-tags"></i>
              <span>تصفح الباقات الجاهزة</span>
            </a>
          </div>
        </div>
        {/* Decorative Circle */}
        <div className="hidden lg:block absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-teal-light/20 blur-2xl"></div>
      </div>

      {/* Service Categories */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-navy">اختر الخدمة التي يحتاجها مشروعك</h2>
            <p className="text-slate-500 text-sm">اضغط على أي خدمة للانتقال مباشرة إلى نموذج الطلب الذكي</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES.map((svc) => (
            <div
              key={svc.id}
              onClick={() => startBrief(svc.id)}
              className="group bg-white p-5 rounded-2xl border border-slate-200 hover:border-teal hover:shadow-lg transition cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-teal-soft text-teal flex items-center justify-center text-xl mb-4 group-hover:bg-teal group-hover:text-white transition">
                <i className={`fa-solid ${svc.icon}`}></i>
              </div>
              <h3 className="font-bold text-navy text-lg mb-1">{svc.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed mb-3">{svc.desc}</p>
              <span className="text-teal font-bold text-xs flex items-center gap-1">
                اطلب الآن <i className="fa-solid fa-arrow-left"></i>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Fixed-Price Packages */}
      <div id="packages-section" className="scroll-mt-28">
        <div className="text-center max-w-2xl mx-auto mb-7">
          <span className="text-teal font-bold text-xs bg-teal-soft px-3 py-1 rounded-full">أسعار واضحة بدون مفاجآت</span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-navy mt-2">الباقات الجاهزة (السوق المصري)</h2>
          <p className="text-slate-500 text-sm mt-1">
            اختر الباقة المناسبة لبراندك وابدأ التنفيذ فوراً مع تعديلين مجانيين وضمان استرداد المبلغ
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PACKAGES.map((pkg) =>
            pkg.featured ? (
              <div key={pkg.name} className="relative bg-navy text-white rounded-2xl p-6 flex flex-col justify-between shadow-xl ring-2 ring-teal">
                <span className="absolute -top-3 left-5 bg-teal text-white text-[11px] font-bold px-3 py-1 rounded-full shadow">الأكثر طلباً</span>
                <div>
                  <div className="text-xs font-bold text-teal-light mb-1">{pkg.category}</div>
                  <h3 className="text-lg font-extrabold">{pkg.name}</h3>
                  <div className="mt-3 mb-4">
                    <span className="text-2xl font-extrabold">{fmt(pkg.price)}</span>{' '}
                    <span className="text-xs text-slate-300 font-semibold">ج.م / شهرياً</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-200 mb-6">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <i className="fa-solid fa-check text-teal-light"></i> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => orderPackage(pkg)}
                  className="w-full py-2.5 rounded-xl bg-teal hover:bg-teal-light text-white font-bold text-sm transition shadow"
                >
                  اطلب الباقة الآن
                </button>
              </div>
            ) : (
              <div key={pkg.name} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition">
                <div>
                  <div className="text-xs font-bold text-teal mb-1">{pkg.category}</div>
                  <h3 className="text-lg font-extrabold text-navy">{pkg.name}</h3>
                  <div className="mt-3 mb-4">
                    <span className="text-2xl font-extrabold text-navy">{fmt(pkg.price)}</span>{' '}
                    <span className="text-xs text-slate-500 font-semibold">ج.م</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <i className="fa-solid fa-check text-teal"></i> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => orderPackage(pkg)}
                  className="w-full py-2.5 rounded-xl border-2 border-navy text-navy font-bold text-sm hover:bg-navy hover:text-white transition"
                >
                  اطلب الباقة
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {/* How it Works & Escrow */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8">
        <h2 className="text-xl font-extrabold text-navy text-center mb-6">كيف نعمل في «فريم»؟</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((s) => (
            <div key={s.n} className="text-center space-y-2">
              <div className={`w-12 h-12 mx-auto rounded-full ${s.color} text-white font-extrabold flex items-center justify-center`}>{s.n}</div>
              <h3 className="font-bold text-navy">{s.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
