import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/AppStore';
import { JOB_FILTERS } from '../../data/content';
import { egp } from '../../lib/format';

function JobCard({ job, onAccept }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="bg-teal-soft text-teal text-[11px] font-bold px-2.5 py-1 rounded-full">{job.typeLabel}</span>
          <span className="text-[11px] text-slate-400 font-bold">#{job.id}</span>
        </div>
        <h3 className="font-extrabold text-navy text-base">{job.title}</h3>
        <p className="text-xs text-slate-500 mt-1">
          {job.brand} • {job.industry}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-semibold">
            <i className="fa-regular fa-clock ml-1"></i> {job.deadline}
          </span>
          {job.hasVoice && (
            <span className="bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg font-semibold">
              <i className="fa-solid fa-microphone ml-1"></i> يحتوي رسالة صوتية
            </span>
          )}
        </div>
      </div>
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <div>
          <div className="text-[10px] text-slate-400">صافي ربحك</div>
          <div className="text-lg font-extrabold text-teal">{egp(job.payout)}</div>
        </div>
        <button onClick={() => onAccept(job.id)} className="bg-navy hover:bg-navy-light text-white font-bold px-4 py-2 rounded-xl text-xs transition">
          قبول الطلب
        </button>
      </div>
    </div>
  );
}

export default function JobBoard() {
  const navigate = useNavigate();
  const { designer, acceptJob } = useAppStore();
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? designer.jobs : designer.jobs.filter((j) => j.type === filter);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-navy">لوحة الطلبات المتاحة (Job Board)</h2>
          <p className="text-xs sm:text-sm text-slate-500">طلبات مدفوعة ومؤكدة من عملاء المنصة — اقبل الطلب المناسب لتخصصك وابدأ التنفيذ</p>
        </div>
        {/* Specialty Filter */}
        <div className="flex flex-wrap gap-2">
          {JOB_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={
                filter === f.id
                  ? 'job-filter-btn px-4 py-1.5 rounded-full text-xs font-bold bg-navy text-white'
                  : 'job-filter-btn px-4 py-1.5 rounded-full text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:border-teal'
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Available Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length === 0 ? (
          <div className="col-span-full text-center py-10 text-slate-400 text-sm">لا توجد طلبات متاحة في هذا التخصص حالياً.</div>
        ) : (
          filtered.map((job) => <JobCard key={job.id} job={job} onAccept={acceptJob} />)
        )}
      </div>

      {/* Accepted Jobs Section */}
      {designer.accepted.length > 0 && (
        <div className="pt-6 border-t border-slate-200">
          <h3 className="text-lg font-extrabold text-navy mb-4 flex items-center gap-2">
            <i className="fa-solid fa-briefcase text-teal"></i>
            <span>مشاريعي الحالية (قيد التنفيذ)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {designer.accepted.map((job) => (
              <div key={job.id} className="bg-teal-soft/50 rounded-2xl border border-teal/40 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-teal text-white text-[11px] font-bold px-2.5 py-1 rounded-full">قيد التنفيذ</span>
                    <span className="text-xs font-extrabold text-navy">{egp(job.payout)}</span>
                  </div>
                  <h4 className="font-extrabold text-navy text-sm">{job.title}</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    {job.brand} • التسليم خلال {job.deadline}
                  </p>
                </div>
                <button
                  onClick={() => navigate('/project')}
                  className="mt-4 w-full bg-white border border-teal text-teal hover:bg-teal hover:text-white font-bold py-2 rounded-xl text-xs transition"
                >
                  فتح غرفة المشروع
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
