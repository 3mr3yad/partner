import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../store/AppStore';
import { MAX_REVISIONS } from '../../data/content';

function StatusTracker({ approved }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div className="status-step p-3 rounded-xl bg-teal-soft border border-teal/30 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full bg-teal text-white flex items-center justify-center text-xs"><i className="fa-solid fa-check"></i></div>
        <span className="text-xs font-bold text-navy">قيد المراجعة</span>
      </div>
      <div className="status-step p-3 rounded-xl bg-teal-soft border border-teal/30 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full bg-teal text-white flex items-center justify-center text-xs"><i className="fa-solid fa-check"></i></div>
        <span className="text-xs font-bold text-navy">جاري التنفيذ</span>
      </div>
      <div
        className={
          approved
            ? 'status-step p-3 rounded-xl bg-teal-soft border border-teal/30 flex items-center gap-2.5'
            : 'status-step p-3 rounded-xl bg-navy text-white flex items-center gap-2.5 shadow'
        }
      >
        <div className="w-7 h-7 rounded-full bg-teal-light text-white flex items-center justify-center text-xs"><i className="fa-solid fa-eye"></i></div>
        <span className="text-xs font-bold">مراجعة المسودة</span>
      </div>
      <div
        className={
          approved
            ? 'status-step p-3 rounded-xl bg-emerald-600 text-white flex items-center gap-2.5 shadow'
            : 'status-step p-3 rounded-xl bg-slate-100 text-slate-400 flex items-center gap-2.5'
        }
      >
        <div className="w-7 h-7 rounded-full bg-slate-300 text-white flex items-center justify-center text-xs"><i className="fa-solid fa-flag-checkered"></i></div>
        <span className="text-xs font-bold">تم التسليم</span>
      </div>
    </div>
  );
}

function ChatMessage({ msg }) {
  if (msg.sender === 'notice') {
    return <div className="bg-slate-100 text-slate-600 p-2.5 rounded-xl text-center text-[11px]">{msg.text}</div>;
  }
  if (msg.sender === 'system') {
    return <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-xl text-center text-[11px] font-bold">{msg.text}</div>;
  }
  if (msg.sender === 'designer') {
    return (
      <div className="flex flex-col items-end">
        <div className="bg-teal-soft text-navy p-3 rounded-2xl rounded-tl-none max-w-[85%]">
          <div className="font-bold text-teal text-[11px] mb-1">{msg.name}</div>
          {msg.text}
        </div>
      </div>
    );
  }
  // client
  return (
    <div className="flex flex-col items-start">
      <div className="bg-navy text-white p-3 rounded-2xl rounded-tr-none max-w-[85%]">
        {msg.attachment ? (
          <>
            <i className="fa-solid fa-file-image ml-1"></i> تم إرفاق ملف: {msg.attachment}
          </>
        ) : (
          <>
            {msg.label && <strong>{msg.label}</strong>} {msg.text}
          </>
        )}
      </div>
    </div>
  );
}

function ProjectChat() {
  const { project, appendChatMessage } = useAppStore();
  const [text, setText] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [project.messages.length]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    appendChatMessage({ sender: 'client', text: t });
    setText('');
  };

  return (
    <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[460px]">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div className="font-bold text-navy text-sm flex items-center gap-2">
          <i className="fa-solid fa-comments text-teal"></i>
          <span>محادثة غرفة المشروع</span>
        </div>
        <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span> متصل الآن
        </span>
      </div>

      {/* Messages List */}
      <div ref={listRef} className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
        {project.messages.map((m) => (
          <ChatMessage key={m.id} msg={m} />
        ))}
      </div>

      {/* Chat Input */}
      <div className="p-3 border-t border-slate-100 flex items-center gap-2">
        <button
          onClick={() => appendChatMessage({ sender: 'client', attachment: 'brand-guidelines.pdf' })}
          title="إرفاق ملف"
          className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
        >
          <i className="fa-solid fa-paperclip"></i>
        </button>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="اكتب رسالتك هنا..."
          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-teal"
        />
        <button onClick={send} className="bg-navy hover:bg-navy-light text-white px-4 py-2 rounded-xl text-xs font-bold transition">
          إرسال
        </button>
      </div>
    </div>
  );
}

export default function ProjectRoom() {
  const { project, approveDraft, submitRevisionRequest, showToast } = useAppStore();
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const { approved } = project;

  const toggleRevisionBox = (show) => {
    if (show && project.revisionsLeft <= 0) {
      showToast(`لقد استنفدت عدد التعديلات المجانية المتاحة (${MAX_REVISIONS}/${MAX_REVISIONS})`, 'info');
      return;
    }
    setRevisionOpen(show);
  };

  const sendRevision = () => {
    const note = revisionNote.trim();
    if (!note) return;
    submitRevisionRequest(note);
    setRevisionNote('');
    setRevisionOpen(false);
  };

  return (
    <section className="space-y-6">
      {/* Project Header & Status Tracker */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-teal-soft text-teal text-xs font-bold px-2.5 py-1 rounded-lg">#FRM-1042</span>
              <h2 className="text-lg sm:text-xl font-extrabold text-navy">{project.title}</h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              المتخصص المُعيّن: <strong className="text-navy">أحمد طارق (فيديو إيديتور مُعتمد ⭐ 4.9)</strong>
            </p>
          </div>

          {/* Revision Counter Badge */}
          <div className="flex items-center gap-3">
            <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
              <i className="fa-solid fa-rotate-left text-amber-600"></i>
              <span>
                التعديلات المتبقية: <span className="text-sm font-extrabold">{project.revisionsLeft}</span> / {MAX_REVISIONS}
              </span>
            </div>
          </div>
        </div>

        <StatusTracker approved={approved} />
      </div>

      {/* Two Columns: Draft Preview & Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Auto-Watermark Draft Preview Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-navy text-base flex items-center gap-2">
                <i className="fa-solid fa-file-video text-teal"></i>
                <span>معاينة المسودة المُسلّمة (النسخة #1)</span>
              </h3>
              {approved ? (
                <span className="text-[11px] font-bold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">معتمد وجاهز للتحميل</span>
              ) : (
                <span className="text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">محمية بعلامة مائية</span>
              )}
            </div>

            {/* Preview Canvas with Watermark */}
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-navy via-slate-800 to-teal h-64 sm:h-72 flex flex-col items-center justify-center text-white p-6 text-center select-none">
              <i className="fa-solid fa-play-circle text-5xl text-white/90 mb-3"></i>
              <div className="font-extrabold text-lg">ريلز إعلاني — كولكشن الصيف 2026</div>
              <div className="text-xs text-slate-300 mt-1">الدقة: 1080x1920 (Full HD) • المدة: 00:32</div>

              {/* Auto-Watermark Overlay (fades + scales out on approval) */}
              <div
                className="watermark-overlay absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                style={approved ? { opacity: 0, transform: 'scale(1.05)' } : undefined}
              >
                <div className="grid grid-cols-2 gap-8 -rotate-12 opacity-60">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="text-white font-extrabold text-sm sm:text-base tracking-widest border border-white/40 px-3 py-1 rounded">
                      مسودة للمعاينة - فريم | Frame
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Revision Request Input Box */}
          {revisionOpen && (
            <div className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-200 space-y-2.5">
              <label className="block text-xs font-bold text-amber-900">اكتب ملاحظات التعديل المطلوبة:</label>
              <input
                type="text"
                value={revisionNote}
                onChange={(e) => setRevisionNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendRevision()}
                placeholder="مثال: يرجى تكبير الخط في الثانية 10 وتغيير لون الكابشن..."
                className="w-full px-3 py-2 rounded-xl border border-amber-300 text-xs outline-none bg-white"
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => toggleRevisionBox(false)} className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-200">
                  إلغاء
                </button>
                <button onClick={sendRevision} className="px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700">
                  إرسال طلب التعديل
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap gap-3">
            {approved ? (
              <button
                onClick={() => showToast('تم بدء تحميل النسخة النهائية النظيفة بدون علامة مائية!', 'success')}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-sm shadow transition flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-cloud-arrow-down"></i>
                <span>تحميل الملفات النهائية (Full HD)</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    setRevisionOpen(false);
                    approveDraft();
                  }}
                  className="flex-1 bg-teal hover:bg-teal-light text-white font-bold py-3 px-4 rounded-xl text-sm shadow transition flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-check-double"></i>
                  <span>اعتماد التصميم وتحميل النسخة النهائية</span>
                </button>
                <button
                  onClick={() => toggleRevisionBox(true)}
                  className="px-4 py-3 rounded-xl border border-amber-400 text-amber-700 hover:bg-amber-50 font-bold text-sm transition flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-pen"></i>
                  <span>طلب تعديل</span>
                </button>
              </>
            )}
          </div>
        </div>

        <ProjectChat />
      </div>
    </section>
  );
}
