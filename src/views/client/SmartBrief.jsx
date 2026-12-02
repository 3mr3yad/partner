import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/AppStore';
import {
  AUDIENCES,
  BRIEF_STEP_TITLES,
  EXPRESS_FEE,
  INDUSTRIES,
  MOODS,
  PAYMENT_METHODS,
  SERVICES,
  SERVICE_DETAIL_GROUPS,
  SOURCE_FILES_FEE,
  detailGroupKey,
} from '../../data/content';
import { cx, egp, fmt, mmss } from '../../lib/format';

const CHIP_ON = 'bg-teal text-white';
const CHIP_OFF = 'bg-slate-100 text-slate-600';

/* ---------------- STEP 1: Basics ---------------- */
function StepBasics() {
  const { brief, patchBrief, setBriefService, toggleAudience } = useAppStore();
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-bold text-navy mb-2">نوع الخدمة المطلوبة</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SERVICES.map((svc) => {
            const selected = brief.service === svc.id;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => setBriefService(svc.id)}
                className={
                  selected
                    ? 'svc-btn p-3 rounded-xl border-2 border-teal bg-teal-soft text-navy font-bold text-xs flex flex-col items-center gap-1.5'
                    : 'svc-btn p-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs flex flex-col items-center gap-1.5 hover:border-teal'
                }
              >
                <i className={cx('fa-solid', svc.icon, selected ? 'text-teal' : 'text-slate-400', 'text-base')}></i> {svc.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-navy mb-2">اسم المشروع / البراند</label>
        <input
          type="text"
          value={brief.brandName}
          onChange={(e) => patchBrief({ brandName: e.target.value })}
          placeholder="مثال: براند كايرو وير / عيادة سمايل"
          className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-teal focus:ring-2 focus:ring-teal/20 outline-none text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-navy mb-2">مجال العمل</label>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => patchBrief({ industry: ind })}
              className={
                brief.industry === ind
                  ? 'ind-chip px-4 py-2 rounded-full text-xs font-bold bg-navy text-white'
                  : 'ind-chip px-4 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200'
              }
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-navy mb-2">الجمهور المستهدف (يمكن اختيار أكثر من فئة)</label>
        <div className="flex flex-wrap gap-2">
          {AUDIENCES.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => toggleAudience(a)}
              className={cx('px-4 py-2 rounded-full text-xs font-bold transition', brief.audiences.includes(a) ? CHIP_ON : CHIP_OFF)}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- STEP 2: Dynamic service details ---------------- */
function ChipGroup({ group }) {
  const { brief, toggleDetail } = useAppStore();
  const selected = brief.details[group.key] || [];
  const isGrid = group.layout === 'grid';
  return (
    <div>
      <label className="block text-sm font-bold text-navy mb-2">{group.label}</label>
      <div className={isGrid ? 'grid grid-cols-3 gap-3' : 'flex flex-wrap gap-2'}>
        {group.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => toggleDetail(group.key, opt)}
            className={cx(
              isGrid ? 'p-3 rounded-xl' : 'px-4 py-2 rounded-full',
              'text-xs font-bold',
              selected.includes(opt) ? CHIP_ON : CHIP_OFF
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepServiceDetails() {
  const { brief, patchBrief } = useAppStore();
  const kind = detailGroupKey(brief.service);
  const groups = SERVICE_DETAIL_GROUPS[kind];

  return (
    <div className="space-y-6">
      <div className="space-y-5">
        {groups.map((g) => (
          <ChipGroup key={`${kind}-${g.key}`} group={g} />
        ))}

        {kind === 'video' && (
          <>
            <div>
              <label className="block text-sm font-bold text-navy mb-2">مصدر اللقطات</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { v: 'ready', l: 'لديّ لقطات مصورة جاهزة' },
                  { v: 'stock', l: 'لقطات Stock + تعليق صوتي' },
                ].map((o) => (
                  <label key={o.v} className="p-3 rounded-xl border border-slate-200 flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="radio"
                      name="footage"
                      checked={brief.footage === o.v}
                      onChange={() => patchBrief({ footage: o.v })}
                      className="accent-teal"
                    />{' '}
                    {o.l}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-navy mb-2">رابط الملفات الخام (Google Drive / WeTransfer)</label>
              <input
                type="url"
                value={brief.rawLink}
                onChange={(e) => patchBrief({ rawLink: e.target.value })}
                placeholder="https://drive.google.com/..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal outline-none text-sm"
              />
            </div>
          </>
        )}

        {kind === 'social' && (
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <div className="text-xs font-bold text-navy">هل تحتاج كتابة المحتوى النصي (Copywriting)؟</div>
              <div className="text-[11px] text-slate-500">سيقوم فريقنا بكتابة النصوص الإعلانية داخل التصاميم</div>
            </div>
            <input
              type="checkbox"
              checked={brief.copywriting}
              onChange={(e) => patchBrief({ copywriting: e.target.checked })}
              className="w-5 h-5 accent-teal"
            />
          </div>
        )}

        {kind === 'logo' && (
          <div>
            <label className="block text-sm font-bold text-navy mb-2">الألوان المفضلة أو المرفوضة</label>
            <input
              type="text"
              value={brief.colorsNote}
              onChange={(e) => patchBrief({ colorsNote: e.target.value })}
              placeholder="مثال: نفضل الكحلي والذهبي، ونرفض الأحمر"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal outline-none text-sm"
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- STEP 3: Mood & voice note ---------------- */
function VoiceRecorder() {
  const { brief, toggleVoiceRecording, deleteSavedVoice, showToast } = useAppStore();
  const { status, seconds } = brief.voice;
  const recording = status === 'recording';

  return (
    <div className="bg-teal-soft/60 border border-teal/30 rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-navy flex items-center gap-2">
            <i className="fa-solid fa-microphone text-teal"></i>
            <span>اشرح فكرتك برسالة صوتية (أسرع من الكتابة!)</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">اضغط للتسجيل وتحدث بحرية عن تفاصيل طلبك</p>
        </div>
        <button
          type="button"
          onClick={toggleVoiceRecording}
          className={cx(
            recording ? 'bg-red-600' : 'bg-navy',
            'hover:bg-navy-light text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition'
          )}
        >
          {recording ? (
            <>
              <i className="fa-solid fa-stop"></i> <span>إيقاف وحفظ</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-microphone"></i> <span>{status === 'idle' ? 'ابدأ التسجيل' : 'إعادة التسجيل'}</span>
            </>
          )}
        </button>
      </div>

      {/* Live Recording Indicator */}
      {recording && (
        <div className="mt-4 bg-white rounded-xl p-3 flex items-center justify-between border border-red-200">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-xs font-bold text-red-600">جاري التسجيل...</span>
            <div className="flex items-center gap-1 h-6">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="wave-bar w-1 bg-teal rounded-full"></span>
              ))}
            </div>
          </div>
          <span className="font-mono text-sm font-bold text-navy">{mmss(seconds)}</span>
        </div>
      )}

      {/* Saved Voice Note Pill */}
      {status === 'saved' && (
        <div className="mt-4 bg-white rounded-xl p-3 flex items-center justify-between border border-teal/40">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => showToast('جاري تشغيل الرسالة الصوتية المسجلة...', 'info')}
              className="w-8 h-8 rounded-full bg-teal text-white flex items-center justify-center text-xs hover:bg-teal-light"
            >
              <i className="fa-solid fa-play"></i>
            </button>
            <div>
              <div className="text-xs font-bold text-navy">رسالة صوتية مرفقة بالطلب</div>
              <div className="text-[11px] text-slate-500">المدة: {mmss(seconds)}</div>
            </div>
          </div>
          <button type="button" onClick={deleteSavedVoice} className="text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1">
            <i className="fa-solid fa-trash"></i> حذف
          </button>
        </div>
      )}
    </div>
  );
}

function StepMood() {
  const { brief, patchBrief, toggleMood } = useAppStore();
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-bold text-navy mb-1">اختر الستايل البصري الأقرب لذوقك (حتى خيارين)</label>
        <p className="text-xs text-slate-500 mb-3">يساعد هذا المصمم على فهم ذوقك بدقة من أول مسودة</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {MOODS.map((m) => {
            const selected = brief.moods.includes(m.en);
            return (
              <div
                key={m.en}
                onClick={() => toggleMood(m.en)}
                className={cx(
                  'mood-card p-3 rounded-2xl border-2 cursor-pointer hover:border-teal transition',
                  selected ? 'border-teal bg-teal-soft/50' : 'border-slate-200'
                )}
              >
                <div className={`h-16 rounded-xl bg-gradient-to-tr ${m.gradient} mb-2 flex items-center justify-center text-white text-xs font-bold`}>
                  {m.en}
                </div>
                <div className="text-xs font-bold text-navy text-center">{m.ar}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-navy mb-2">روابط أمثلة أو منافسين يعجبك مستواهم (اختياري)</label>
        <input
          type="url"
          value={brief.refLink}
          onChange={(e) => patchBrief({ refLink: e.target.value })}
          placeholder="https://instagram.com/example"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal outline-none text-sm"
        />
      </div>

      <VoiceRecorder />
    </div>
  );
}

/* ---------------- STEP 4: Checkout & escrow ---------------- */
function StepCheckout() {
  const { brief, patchBrief, checkout } = useAppStore();
  const deliveryOptions = [
    { v: 'normal', l: 'تسليم عادي (3–5 أيام)', price: 'مشمول', priceClass: 'text-teal' },
    { v: 'express', l: 'مستعجل (24–48 ساعة)', price: `+${fmt(EXPRESS_FEE)} ج.م`, priceClass: 'text-navy' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-navy mb-2">سرعة التسليم</label>
          <div className="space-y-2">
            {deliveryOptions.map((o) => (
              <label
                key={o.v}
                className={cx(
                  'flex items-center justify-between p-3 rounded-xl cursor-pointer',
                  brief.delivery === o.v ? 'border-2 border-teal bg-teal-soft/50' : 'border border-slate-200 hover:border-teal'
                )}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="delivery"
                    value={o.v}
                    checked={brief.delivery === o.v}
                    onChange={() => patchBrief({ delivery: o.v })}
                    className="accent-teal"
                  />
                  <span className="text-xs font-bold text-navy">{o.l}</span>
                </div>
                <span className={`text-xs font-bold ${o.priceClass}`}>{o.price}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-navy mb-2">إضافات اختيارية (Add-ons)</label>
          <label
            className={cx(
              'flex items-start justify-between p-3.5 rounded-xl cursor-pointer',
              brief.sourceFiles ? 'border-2 border-teal bg-teal-soft/50' : 'border border-slate-200 hover:border-teal'
            )}
          >
            <div className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={brief.sourceFiles}
                onChange={(e) => patchBrief({ sourceFiles: e.target.checked })}
                className="mt-0.5 accent-teal w-4 h-4"
              />
              <div>
                <div className="text-xs font-bold text-navy">الملفات المفتوحة (Source Files)</div>
                <div className="text-[11px] text-slate-500">ملفات PSD / AI / Premiere قابلة للتعديل</div>
              </div>
            </div>
            <span className="text-xs font-bold text-navy whitespace-nowrap">+{fmt(SOURCE_FILES_FEE)} ج.م</span>
          </label>
        </div>
      </div>

      {/* Payment Methods */}
      <div>
        <label className="block text-sm font-bold text-navy mb-2">طريقة الدفع الآمن</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PAYMENT_METHODS.map((p) => {
            const selected = brief.payment === p.value;
            return (
              <label
                key={p.value}
                className={cx(
                  'p-3 rounded-xl cursor-pointer flex items-center gap-2.5',
                  selected ? 'border-2 border-teal bg-teal-soft/40' : 'border border-slate-200 hover:border-teal'
                )}
              >
                <input
                  type="radio"
                  name="payment"
                  value={p.value}
                  checked={selected}
                  onChange={() => patchBrief({ payment: p.value })}
                  className="accent-teal"
                />
                <div>
                  <div className="text-xs font-bold text-navy">{p.title}</div>
                  <div className={`text-[10px] ${p.highlight ? 'text-teal font-semibold' : 'text-slate-500'}`}>{p.sub}</div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Order Summary Box */}
      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-sm">
        <div className="flex justify-between text-slate-600 text-xs">
          <span>{brief.packageName || 'الخدمة المختارة'}</span>
          <span className="font-bold">{egp(brief.basePrice)}</span>
        </div>
        {checkout.isExpress && (
          <div className="flex justify-between text-slate-600 text-xs">
            <span>رسوم التسليم المستعجل (24–48 ساعة)</span>
            <span className="font-bold">{egp(EXPRESS_FEE)}</span>
          </div>
        )}
        {checkout.hasSource && (
          <div className="flex justify-between text-slate-600 text-xs">
            <span>الملفات المفتوحة (Source Files)</span>
            <span className="font-bold">{egp(SOURCE_FILES_FEE)}</span>
          </div>
        )}
        <div className="border-t border-slate-200 pt-2 flex justify-between text-navy font-extrabold text-base">
          <span>الإجمالي المطلوب</span>
          <span className="text-teal">{egp(checkout.total)}</span>
        </div>
      </div>

      {/* Escrow Guarantee Banner */}
      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs">
        <i className="fa-solid fa-lock text-lg text-emerald-600"></i>
        <span>
          <strong>ضمان فريم (Escrow):</strong> مبلغك محفوظ بأمان لدينا ولا يُحوّل للمصمم إلا بعد مراجعتك للتصميم وضغطك على زر
          «اعتماد التصميم».
        </span>
      </div>
    </div>
  );
}

/* ---------------- WIZARD ---------------- */
const STEPS = [StepBasics, StepServiceDetails, StepMood, StepCheckout];

export default function SmartBrief() {
  const navigate = useNavigate();
  const { brief, changeBriefStep, submitBriefOrder } = useAppStore();
  const { step } = brief;
  const StepComponent = STEPS[step - 1];

  const submit = () => {
    submitBriefOrder();
    navigate('/project');
  };

  return (
    <section className="max-w-3xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Wizard Header & Progress */}
        <div className="bg-navy text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-extrabold">معالج طلب الخدمة الذكي (Smart Brief)</h2>
              <p className="text-xs text-slate-300 mt-1">{BRIEF_STEP_TITLES[step - 1]}</p>
            </div>
            {brief.showPackageBadge && (
              <span className="bg-teal text-white text-xs font-bold px-3 py-1 rounded-full">
                {brief.packageName} — {egp(brief.basePrice)}
              </span>
            )}
          </div>
          {/* Progress Bar */}
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={cx('h-2 rounded-full transition-all', i <= step ? 'bg-teal-light' : 'bg-white/20')}></div>
            ))}
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <StepComponent />

          {/* Wizard Footer Buttons */}
          <div className="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
            {step > 1 && (
              <button
                type="button"
                onClick={() => changeBriefStep(-1)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-bold text-sm hover:bg-slate-50"
              >
                <i className="fa-solid fa-arrow-right ml-1"></i> السابق
              </button>
            )}
            <div className="flex-1"></div>
            {step < 4 ? (
              <button
                type="button"
                onClick={() => changeBriefStep(1)}
                className="bg-navy hover:bg-navy-light text-white font-bold px-6 py-2.5 rounded-xl text-sm transition flex items-center gap-2"
              >
                <span>التالي</span>
                <i className="fa-solid fa-arrow-left"></i>
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                className="bg-teal hover:bg-teal-light text-white font-bold px-6 py-3 rounded-xl text-sm shadow-lg transition flex items-center gap-2"
              >
                <i className="fa-solid fa-check-circle"></i>
                <span>تأكيد الطلب وفتح غرفة المشروع</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
