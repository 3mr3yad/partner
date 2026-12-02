import { useState } from 'react';
import { useAppStore } from '../store/AppStore';

export default function WithdrawModal() {
  const { designer, setWithdrawOpen, confirmWithdrawal } = useAppStore();
  const [method, setMethod] = useState('InstaPay');
  const [account, setAccount] = useState('');
  const [amount, setAmount] = useState('2000');

  if (!designer.withdrawOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-navy">طلب سحب الأرباح</h3>
          <button onClick={() => setWithdrawOpen(false)} className="text-slate-400 hover:text-slate-600" aria-label="إغلاق">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-navy mb-1">وسيلة السحب</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white outline-none"
            >
              <option value="InstaPay">InstaPay (تحويل فوري)</option>
              <option value="فودافون كاش">فودافون كاش</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-navy mb-1">عنوان InstaPay أو رقم المحفظة</label>
            <input
              type="text"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="username@instapay أو 010xxxxxxxx"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none"
            />
          </div>
          <div>
            <label className="block font-bold text-navy mb-1">المبلغ المطلوب (ج.م)</label>
            <input
              type="number"
              min="500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 outline-none"
            />
          </div>
        </div>
        <button
          onClick={() => confirmWithdrawal(parseInt(amount, 10), method)}
          className="w-full bg-navy hover:bg-navy-light text-white font-bold py-2.5 rounded-xl text-sm"
        >
          تأكيد طلب السحب
        </button>
      </div>
    </div>
  );
}
