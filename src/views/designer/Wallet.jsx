import { useAppStore } from '../../store/AppStore';
import { egp } from '../../lib/format';

export default function Wallet() {
  const { designer, setWithdrawOpen } = useAppStore();

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-navy">المحفظة والأرباح</h2>
          <p className="text-xs sm:text-sm text-slate-500">تُضاف أرباحك تلقائياً للرصيد المتاح فور اعتماد العميل للمشروع</p>
        </div>
        <button
          onClick={() => setWithdrawOpen(true)}
          className="bg-teal hover:bg-teal-light text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow transition flex items-center gap-2"
        >
          <i className="fa-solid fa-money-bill-transfer"></i>
          <span>طلب سحب الأرباح</span>
        </button>
      </div>

      {/* Wallet Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-bold text-slate-500 mb-1 flex items-center gap-1.5">
            <i className="fa-solid fa-hourglass-half text-amber-500"></i> الرصيد المعلق (Escrow - قيد التنفيذ)
          </div>
          <div className="text-2xl font-extrabold text-navy mt-2">{egp(designer.escrow)}</div>
        </div>
        <div className="bg-navy text-white rounded-2xl p-5 shadow-md">
          <div className="text-xs font-bold text-teal-light mb-1 flex items-center gap-1.5">
            <i className="fa-solid fa-wallet"></i> الرصيد المتاح للسحب
          </div>
          <div className="text-2xl font-extrabold mt-2">{egp(designer.available)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-bold text-slate-500 mb-1 flex items-center gap-1.5">
            <i className="fa-solid fa-chart-line text-emerald-500"></i> إجمالي الأرباح المحققة
          </div>
          <div className="text-2xl font-extrabold text-navy mt-2">{egp(designer.total)}</div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 font-bold text-navy text-sm">سجل المعاملات الأخيرة</div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold">
              <tr>
                <th className="p-3.5">العملية</th>
                <th className="p-3.5">التاريخ</th>
                <th className="p-3.5">المبلغ</th>
                <th className="p-3.5">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {designer.transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="p-3.5 font-bold text-navy">{tx.label}</td>
                  <td className="p-3.5 text-slate-500">{tx.date}</td>
                  <td className={`p-3.5 font-bold ${tx.amountClass}`}>{tx.amount}</td>
                  <td className="p-3.5">
                    <span className={`${tx.statusClass} px-2.5 py-1 rounded-full font-bold`}>{tx.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
