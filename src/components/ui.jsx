import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useI18n } from '../i18n/I18nProvider';
import { cx, fmt } from '../lib/format';
import { EASE, fadeUp, inView, stagger } from '../lib/motion';

/* ---------- Brand mark: lit square with a neon "²" ---------- */
export function Logo({ compact = false }) {
  const { t } = useI18n();
  return (
    <div className="group flex items-center gap-3">
      <div className="relative grid h-11 w-11 place-items-center rounded-2xl border border-neon/40 bg-gradient-to-br from-night-3 to-night shadow-neon-sm transition-transform duration-500 group-hover:rotate-[8deg]">
        <i className="fa-solid fa-lightbulb text-lg text-white transition-colors duration-300 group-hover:text-neon"></i>
        <span className="absolute -top-1.5 -end-1.5 grid h-5 w-5 place-items-center rounded-md bg-neon text-[11px] font-bold text-night shadow-neon-sm animate-flicker">
          2
        </span>
      </div>
      {!compact && (
        <div>
          <div className="text-xl font-bold leading-none tracking-tight text-white">
            <span dir="ltr">
              idea<sup className="ms-0.5 text-sm text-neon text-glow">2</sup>
            </span>
          </div>
          <div className="mt-1 text-[11px] text-mist">{t('brand.tagline')}</div>
        </div>
      )}
    </div>
  );
}

/* ---------- Route-level page transition ---------- */
export function Page({ children, className }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Section heading with kicker ---------- */
export function SectionHeading({ kicker, title, sub, center = false, action }) {
  return (
    <motion.div
      variants={stagger(0.08)}
      {...inView}
      className={cx('mb-8 flex flex-wrap items-end justify-between gap-4', center && 'flex-col items-center text-center')}
    >
      <div className={cx('max-w-2xl', center && 'mx-auto')}>
        {kicker && (
          <motion.span variants={fadeUp} className="kicker">
            <span className="h-1.5 w-1.5 rounded-full bg-neon shadow-neon-sm"></span>
            {kicker}
          </motion.span>
        )}
        <motion.h2 variants={fadeUp} className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          {title}
        </motion.h2>
        {sub && (
          <motion.p variants={fadeUp} className="mt-2 text-sm text-mist sm:text-base">
            {sub}
          </motion.p>
        )}
      </div>
      {action && <motion.div variants={fadeUp}>{action}</motion.div>}
    </motion.div>
  );
}

/* ---------- Card with mouse-follow neon glow + lift ---------- */
export function SpotlightCard({ children, className, lift = true, ...props }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  return (
    <motion.div
      onMouseMove={onMove}
      whileHover={lift ? { y: -6 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={cx('spotlight', className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Number that counts up when visible / when it changes ---------- */
export function CountUp({ value, duration = 1.2, format = fmt, className }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const from = useRef(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!seen) return undefined;
    if (reduce) {
      setDisplay(value);
      from.current = value;
      return undefined;
    }
    const controls = animate(from.current, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(v),
    });
    from.current = value;
    return () => controls.stop();
  }, [value, seen, duration, reduce]);

  return (
    <span ref={ref} className={className}>
      {format(Math.round(display))}
    </span>
  );
}

/* ---------- Modal with spring panel ---------- */
export function Modal({ open, onClose, children, className }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/70 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className={cx(
              'relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-night-2 p-6 shadow-2xl',
              className
            )}
          >
            <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-48 rounded-full bg-neon/20 blur-3xl"></div>
            <div className="relative">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Top scroll progress bar ---------- */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-right bg-gradient-to-l from-neon via-cyan-300 to-electric ltr:origin-left ltr:bg-gradient-to-r"
    />
  );
}

/* ---------- Confetti burst (fires when `trigger` increments) ---------- */
const CONFETTI_COLORS = ['#39FF88', '#8BFFBE', '#3D7BFF', '#22E1FF', '#FFFFFF'];
export function Confetti({ trigger }) {
  const reduce = useReducedMotion();
  const [burst, setBurst] = useState(null);

  useEffect(() => {
    if (!trigger || reduce) return undefined;
    const w = window.innerWidth;
    const h = window.innerHeight;
    setBurst({
      key: trigger,
      pieces: Array.from({ length: 80 }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * w * 0.95,
        y: h * (0.55 + Math.random() * 0.5),
        r: Math.random() * 720 - 360,
        d: 1.8 + Math.random() * 1.4,
        delay: Math.random() * 0.25,
        c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        s: 6 + Math.random() * 8,
        square: Math.random() > 0.5,
      })),
    });
    const id = setTimeout(() => setBurst(null), 3600);
    return () => clearTimeout(id);
  }, [trigger, reduce]);

  if (!burst) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {burst.pieces.map((p) => (
        <motion.span
          key={`${burst.key}-${p.id}`}
          className="absolute left-1/2 top-0"
          style={{
            width: p.s,
            height: p.square ? p.s : p.s * 0.4,
            background: p.c,
            borderRadius: p.square ? 2 : 999,
            boxShadow: `0 0 8px ${p.c}`,
          }}
          initial={{ x: 0, y: -20, rotate: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, rotate: p.r, opacity: [1, 1, 0] }}
          transition={{ duration: p.d, delay: p.delay, ease: [0.2, 0.6, 0.4, 1] }}
        />
      ))}
    </div>
  );
}

/* ---------- Directional arrow (points "forward" in both RTL and LTR) ---------- */
export function ForwardArrow({ className }) {
  return <i className={cx('fa-solid fa-arrow-left ltr:rotate-180', className)}></i>;
}
export function BackArrow({ className }) {
  return <i className={cx('fa-solid fa-arrow-right ltr:rotate-180', className)}></i>;
}
