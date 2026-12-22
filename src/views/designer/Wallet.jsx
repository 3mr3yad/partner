import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '../../store/AppStore';
import { useI18n } from '../../i18n/I18nProvider';
import { TX_STATUS_STYLES } from '../../data/content';
import { cx, fmt } from '../../lib/format';
import { fadeUp, stagger } from '../../lib/motion';
import { CountUp, Page, SectionHeading, SpotlightCard } from '../../components/ui';

function Amount({ value }) {
  const { lang, t } = useI18n();
  const c = t('common.currency');
  return (
    <>
      {lang === 'en' && <span className="me-1 text-base text-mist">{c}</span>}
      <CountUp value={value} format={fmt} />
      {lang === 'ar' && <span className="ms-1 text-base text-mist">{c}</span>}
    </>
  );
}

export default function Wallet() {
  const { designer, setWithdrawOpen } = useAppStore();
  const { t, m, money } = useI18n();

  const txLabel = (tx) => {
    if (tx.kind === 'earning') return t('designer.tx.earning', { ref: tx.ref, item: t(`designer.txItems.${tx.item}`) });
    return t(`designer.tx.${tx.kind}`, { method: t(`designer.methodShort.${tx.method}`) });
  };
  const amountClass = (tx) =>
    tx.amount < 0 ? 'text-white/80' : tx.status === 'escrow' ? 'text-amber-300' : 'text-violet';

  const action = (
    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} onClick={() => setWithdrawOpen(true)} className="btn-violet px-5 py-3 text-sm">
      <i className="fa-solid fa-money-bill-transfer"></i>
      {t('designer.withdraw')}
    </motion.button>
  );

  return (
    <Page className="space-y-8">
      <SectionHeading kicker={t('designer.walletKicker')} title={t('designer.walletTitle')} sub={t('designer.walletSub')} action={action} />

      <motion.div variants={stagger(0.1)} initial="hidden" animate="show" className="grid gap-5 sm:grid-cols-3">
        <motion.div variants={fadeUp}>
          <SpotlightCard className="card h-full p-6">
            <div className="flex items-center gap-2 text-xs font-bold text-mist">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
                <i className="fa-solid fa-hourglass-half"></i>
              </span>
              {t('designer.escrow')}
            </div>
            <div className="mt-4 text-3xl font-bold text-white">
              <Amount value={designer.escrow} />
            </div>
          </SpotlightCard>
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="relative h-full overflow-hidden rounded-3xl border border-violet/40 bg-gradient-to-br from-ink-3 to-ink-2 p-6 shadow-violet">
            <div className="absolute -top-16 -end-16 h-40 w-40 animate-blob rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,0.25),rgba(182,81,252,0.125)_45%,transparent)]"></div>
            <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_40%,rgba(182,81,252,.08)_50%,transparent_60%)] bg-[length:200%_100%]"></div>
            <div className="relative flex items-center gap-2 text-xs font-bold text-violet">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet text-ink">
                <i className="fa-solid fa-wallet"></i>
              </span>
              {t('designer.available')}
            </div>
            <div className="relative mt-4 text-3xl font-bold text-white text-glow">
              <Amount value={designer.available} />
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp}>
          <SpotlightCard className="card h-full p-6">
            <div className="flex items-center gap-2 text-xs font-bold text-mist">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-pink/15 text-violet-light">
                <i className="fa-solid fa-chart-line"></i>
              </span>
              {t('designer.total')}
            </div>
            <div className="mt-4 text-3xl font-bold text-white">
              <Amount value={designer.total} />
            </div>
          </SpotlightCard>
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-white/10 p-5 text-sm font-bold text-white">
          <i className="fa-solid fa-receipt text-violet"></i>
          {t('designer.txTitle')}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-white/[0.03] font-bold text-mist">
              <tr>
                {m.designer.cols.map((c) => (
                  <th key={c} className="whitespace-nowrap p-4 text-start">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence initial={false}>
                {designer.transactions.map((tx) => (
                  <motion.tr
                    key={tx.id}
                    layout
                    initial={{ opacity: 0, backgroundColor: 'rgba(182,81,252,0.15)' }}
                    animate={{ opacity: 1, backgroundColor: 'rgba(182,81,252,0)' }}
                    transition={{ duration: 1.2 }}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="p-4 font-bold text-white">{txLabel(tx)}</td>
                    <td className="whitespace-nowrap p-4 text-mist" dir="ltr">
                      {tx.date ?? t('common.today')}
                    </td>
                    <td className={cx('whitespace-nowrap p-4 font-bold', amountClass(tx))}>
                      {tx.amount < 0 ? '−' : '+'}
                      {money(Math.abs(tx.amount))}
                    </td>
                    <td className="p-4">
                      <span className={cx('whitespace-nowrap rounded-full border px-2.5 py-1 font-bold', TX_STATUS_STYLES[tx.status])}>
                        {t(`designer.txStatus.${tx.status}`)}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>
    </Page>
  );
}
