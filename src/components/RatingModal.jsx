import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/AppStore';
import { useI18n } from '../i18n/I18nProvider';
import { Modal } from './ui';

export default function RatingModal() {
  const { project, setRating, closeRatingModal } = useAppStore();
  const { t } = useI18n();
  const [hover, setHover] = useState(0);
  const shown = hover || project.rating;

  return (
    <Modal open={project.ratingOpen} onClose={closeRatingModal} className="text-center">
      <div className="space-y-4">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.15 }}
          className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-violet text-2xl text-ink shadow-violet"
        >
          <i className="fa-solid fa-award"></i>
        </motion.div>
        <h3 className="text-lg font-bold text-white">{t('project.ratingTitle')}</h3>
        <p className="text-sm text-mist">{t('project.ratingText')}</p>
        <div className="flex justify-center gap-2 text-3xl" onMouseLeave={() => setHover(0)} dir="ltr">
          {[1, 2, 3, 4, 5].map((n) => (
            <motion.button
              key={n}
              type="button"
              aria-label={`${n}`}
              onMouseEnter={() => setHover(n)}
              onClick={() => setRating(n)}
              whileHover={{ scale: 1.25, rotate: 8 }}
              whileTap={{ scale: 0.85 }}
              animate={n <= shown ? { scale: [1, 1.2, 1] } : { scale: 1 }}
              transition={{ duration: 0.25 }}
              className={n <= shown ? 'text-violet drop-shadow-[0_0_10px_rgba(182,81,252,.7)]' : 'text-white/15'}
            >
              <i className="fa-solid fa-star"></i>
            </motion.button>
          ))}
        </div>
        <button onClick={closeRatingModal} className="btn-violet w-full py-3 text-sm">
          {t('project.ratingSubmit')}
        </button>
      </div>
    </Modal>
  );
}
