import { useState } from 'react';
import { useAppStore } from '../store/AppStore';
import { useI18n } from '../i18n/I18nProvider';
import { WITHDRAW_METHODS } from '../data/content';
import { Modal } from './ui';

export default function WithdrawModal() {
  const { designer, setWithdrawOpen, confirmWithdrawal } = useAppStore();
  const { t, money } = useI18n();
  const [method, setMethod] = useState('instapay');
  const [account, setAccount] = useState('');
  const [amount, setAmount] = useState('2000');

  return (
    <Modal open={designer.withdrawOpen} onClose={() => setWithdrawOpen(false)}>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">{t('designer.withdrawTitle')}</h3>
          <button
            onClick={() => setWithdrawOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-xl text-mist transition hover:bg-white/10 hover:text-white"
            aria-label={t('common.close')}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="rounded-2xl border border-violet/20 bg-violet/5 p-4">
          <div className="text-xs text-mist">{t('designer.available')}</div>
          <div className="mt-1 text-2xl font-bold text-violet">{money(designer.available)}</div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">{t('designer.methodLabel')}</label>
            <div className="grid grid-cols-2 gap-2">
              {WITHDRAW_METHODS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMethod(id)}
                  className={`rounded-2xl border px-3 py-3 text-xs font-bold transition ${
                    method === id ? 'border-violet bg-violet/10 text-white shadow-violet-sm' : 'border-white/10 bg-white/5 text-mist hover:border-white/30'
                  }`}
                >
                  {t(`designer.methods.${id}`)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">{t('designer.accountLabel')}</label>
            <input
              type="text"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder={t('designer.accountPlaceholder')}
              className="input"
              dir="ltr"
            />
          </div>
          <div>
            <label className="label">{t('designer.amountLabel')}</label>
            <input type="number" min="500" value={amount} onChange={(e) => setAmount(e.target.value)} className="input" dir="ltr" />
          </div>
        </div>

        <button
          onClick={() => confirmWithdrawal(parseInt(amount, 10), method)}
          className="btn-violet w-full py-3 text-sm"
        >
          <i className="fa-solid fa-paper-plane"></i> {t('designer.confirmWithdraw')}
        </button>
      </div>
    </Modal>
  );
}
