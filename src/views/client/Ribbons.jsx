import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useI18n } from '../../i18n/I18nProvider';
import { cx } from '../../lib/format';

/*
 * Three tilted tapes crossing the page, each an endless ticker: sectors on a dark tape, what
 * we make on the big brand-gradient tape, and our promises on a light tape. They run in
 * alternating directions, speed up while the page is scrolled, and tilt a little as the
 * section passes. Static for visitors who prefer reduced motion.
 */

const wrap = (v) => ((((v + 50) % 50) + 50) % 50) - 50; // keep within [-50, 0)

function Tape({ items, label, speed, tilt, sep, className, textClass, sepClass, velocity, scrollTilt, active, rtl }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0); // % of the track (two copies wide)
  useAnimationFrame((_, delta) => {
    if (reduce || !active.current) return;
    const boost = 1 + Math.min(5, Math.abs(velocity.get()) / 400);
    x.set(wrap(x.get() + speed * boost * (delta / 1000)));
  });
  // In RTL the track is anchored to the right, so it travels the other way.
  const tx = useTransform(x, (v) => `${rtl ? -v : v}%`);
  const rotate = useTransform(scrollTilt, (p) => tilt + p * Math.sign(tilt || 1) * 1.6);

  const copy = (k) => (
    <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0 || undefined}>
      {(label ? [label, ...items, ...items] : [...items, ...items]).map((item, i) => (
        <span key={i} className="flex items-center">
          <span className={cx('px-5 sm:px-7', sepClass)}>{sep}</span>
          <span className={cx('whitespace-nowrap', textClass)}>{item}</span>
        </span>
      ))}
    </div>
  );

  return (
    <motion.div className={cx('absolute -left-[15%] w-[130%] will-change-transform', className)} style={{ rotate }}>
      <div className="overflow-hidden">
        <motion.div className="flex w-max will-change-transform" style={{ x: tx }}>
          {copy(0)}
          {copy(1)}
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function Ribbons() {
  const { m, t, lang } = useI18n();
  const r = m.home.ribbons;
  const rtl = lang === 'ar';
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '200px' });
  const active = useRef(false);
  active.current = inView;

  const { scrollY, scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const scrollTilt = useTransform(scrollYProgress, [0, 1], [-1, 1]);
  const shared = { velocity, scrollTilt, active, rtl };

  const display = 'font-black uppercase leading-none tracking-tight rtl:font-bold rtl:tracking-normal';
  return (
    <section
      ref={ref}
      aria-label={t('home.servicesKicker')}
      className="relative z-10 -my-10 mx-[calc(50%-50vw)] h-[15rem] overflow-x-clip sm:-my-14 sm:h-[19rem] lg:h-[21rem]"
    >
      {/* Sectors: dark tape with violet edges */}
      <Tape
        {...shared}
        items={r.sectors}
        speed={-1.6}
        tilt={5}
        sep="✦"
        className="top-[10%] border-y border-violet/60 bg-ink-4 py-2.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,.8)] sm:py-3.5"
        textClass={cx(display, 'text-lg text-violet-light sm:text-2xl lg:text-3xl')}
        sepClass="text-base text-violet sm:text-xl"
      />
      {/* What we make: the brand tape, on top */}
      <Tape
        {...shared}
        items={m.home.marquee}
        label={r.label}
        speed={-2.4}
        tilt={-2.5}
        sep="✕"
        className="top-[36%] z-20 bg-gradient-to-r from-violet-light via-violet to-violet-pink py-3.5 shadow-[0_20px_50px_-15px_rgba(126,28,252,.9)] sm:py-5"
        textClass={cx(display, 'text-2xl text-ink sm:text-4xl lg:text-5xl')}
        sepClass="text-xl text-ink/60 sm:text-3xl"
      />
      {/* Promises: light tape, running the other way */}
      <Tape
        {...shared}
        items={r.promises}
        speed={1.8}
        tilt={-7}
        sep="✦"
        className="top-[63%] z-10 bg-[#F4EEFF] py-2.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,.8)] sm:py-3.5"
        textClass={cx(display, 'text-lg text-ink sm:text-2xl lg:text-3xl')}
        sepClass="text-base text-violet-deep sm:text-xl"
      />
    </section>
  );
}
