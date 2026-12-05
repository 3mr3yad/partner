// Shared Framer Motion presets so every section animates with the same rhythm.
export const EASE = [0.22, 1, 0.36, 1];

export const stagger = (gap = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export const popIn = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 22 } },
};

export const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-80px' } };
