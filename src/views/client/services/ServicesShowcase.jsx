import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  PresenceContext,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useI18n } from '../../../i18n/I18nProvider';
import { DEFAULT_PRICES, SERVICES } from '../../../data/content';
import { cx, fmt } from '../../../lib/format';
import { EASE } from '../../../lib/motion';
import { ForwardArrow } from '../../../components/ui';

/*
 * "What we do": a hand (rendered in Figma, background keyed out) holds a glass card for the
 * current service by its right edge, between thumb and index finger. Changing service, the
 * wrist turns and flips the card over: the back face is the next service. The service's tools
 * float around the card as glass icons, wired to it, with light bursting from behind.
 * Auto-advances; the rail, arrows, keys and swipe also work.
 *
 * All positions are in cqw of a 5:4 stage (100cqw wide, 80cqw tall).
 * Art: public/brand/services/hand-pinch.webp (square; the pinch is at 36.6% / 27.8%) and
 * {id}-tile.webp (the 3D glass artwork of each service, cropped from the Figma renders).
 */

const SLIDE_MS = 7000;
const FLIP_S = 1.05;
const pad = (n) => String(n).padStart(2, '0');
const SCENE_BG = '#140134';

// The hand is two layers of the same image: the whole hand behind the card, and in front of
// it the same hand without the index fingertip, so the index is behind the card and the thumb
// in front, holding it by its bottom right corner.
const HAND = { left: 37.9, top: 31.8, size: 60 }; // the hand image box
const PINCH = { x: HAND.left + 0.4023 * HAND.size, y: HAND.top + 0.2822 * HAND.size }; // edge of the cut, between the fingers
// The card: its bottom right corner sits between the fingers.
const CARD = { w: 24, h: 30.5 };
CARD.x = PINCH.x - CARD.w / 2;
CARD.y = PINCH.y + 2.4 - CARD.h / 2;
// Six tool slots around the card, clear of the hand.
const SLOTS = [
  [24, 8],
  [55, 4],
  [77, 13],
  [91, 28],
  [9, 36],
  [20, 64],
];

function usePreloadArt() {
  useEffect(() => {
    ['hand-pinch', 'hand-pinch-front', ...SERVICES.map((sv) => `${sv.id}-tile`)].forEach((n) => {
      const img = new Image();
      img.src = `/brand/services/${n}.webp`;
    });
  }, []);
}

const at = (x, y) => ({ left: `${x}cqw`, top: `${y}cqw` });

/* ---------- Scene ---------- */

function Rays({ reduce, pulse }) {
  return (
    <div className="pointer-events-none absolute" style={at(CARD.x, CARD.y)} aria-hidden="true">
      <motion.div
        className="absolute h-[120cqw] w-[120cqw] will-change-transform [background:repeating-conic-gradient(from_0deg,transparent_0deg_7deg,rgba(210,122,252,.2)_8.5deg,transparent_10deg_19deg)] [mask-image:radial-gradient(circle,black_0%,transparent_55%)]"
        style={{ x: '-50%', y: '-50%' }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
      />
      {/* Core glow, flares as each new face lands */}
      <motion.div
        key={pulse}
        className="absolute h-[40cqw] w-[40cqw] rounded-full bg-[radial-gradient(circle,rgba(235,135,252,.5),rgba(182,81,252,.25)_35%,transparent_70%)]"
        style={{ x: '-50%', y: '-50%' }}
        initial={reduce ? false : { scale: 0.7, opacity: 1 }}
        animate={{ scale: 1, opacity: 0.5 }}
        transition={{ delay: FLIP_S * 0.8, duration: 1.2, ease: 'easeOut' }}
      />
    </div>
  );
}

function Links({ id }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true">
      {SLOTS.map(([x, y], i) => (
        <motion.line
          key={`${id}-${i}`}
          x1={CARD.x}
          y1={CARD.y}
          x2={x}
          y2={y}
          stroke="rgba(235,135,252,.4)"
          strokeWidth="1"
          strokeDasharray="2 5"
          vectorEffect="non-scaling-stroke"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: FLIP_S * 0.7 + i * 0.06, ease: EASE }}
        />
      ))}
    </svg>
  );
}

/** A glass app-icon tile. */
function GlassIcon({ icon, size = 9 }) {
  return (
    <span
      className="relative grid place-items-center rounded-[28%] border border-white/25 bg-gradient-to-br from-white/[0.18] to-white/[0.04] shadow-[0_1.4cqw_3cqw_-0.8cqw_rgba(126,28,252,.9),inset_0_1px_0_rgba(255,255,255,.4)]"
      style={{ width: `${size}cqw`, height: `${size}cqw` }}
    >
      <span className="absolute inset-[12%] rounded-[24%] bg-gradient-to-br from-violet-deep/50 to-violet-pink/20"></span>
      <i
        className={cx('fa-solid relative bg-gradient-to-b from-white to-violet-light bg-clip-text text-transparent drop-shadow-[0_0_0.8cqw_rgba(235,135,252,.8)]', icon)}
        style={{ fontSize: `${size * 0.4}cqw` }}
      ></i>
    </span>
  );
}

function ToolIcon({ icon, slot, i, reduce }) {
  // Sits at its slot; flies out from (and back into) the card with transforms only.
  const home = { x: `${CARD.x - slot[0]}cqw`, y: `${CARD.y - slot[1]}cqw` };
  return (
    <span className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={at(slot[0], slot[1])}>
      <motion.span
        className="block will-change-transform"
        initial={{ ...home, scale: 0.2, opacity: 0 }}
        animate={{ x: '0cqw', y: '0cqw', scale: 1, opacity: 1 }}
        exit={{ ...home, scale: 0.2, opacity: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.6, 1] } }}
        transition={{ type: 'spring', stiffness: 70, damping: 15, delay: FLIP_S * 0.55 + i * 0.07, opacity: { duration: 0.35, delay: FLIP_S * 0.55 + i * 0.07 } }}
      >
        <motion.span
          className="block will-change-transform"
          animate={reduce ? undefined : { y: ['0cqw', i % 2 ? '-1cqw' : '1cqw', '0cqw'], rotate: [0, i % 2 ? 3 : -3, 0] }}
          transition={{ duration: 5 + i * 0.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <GlassIcon icon={icon} size={i % 3 === 1 ? 10.5 : 8.5} />
        </motion.span>
      </motion.span>
    </span>
  );
}

/** One face of the card. */
function CardFace({ service, title, back, live }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden rounded-[2.6cqw] border border-white/35 bg-gradient-to-br from-[#3a1470]/90 to-[#1c0640]/90 p-[1.4cqw] shadow-[0_3cqw_7cqw_-2cqw_rgba(126,28,252,.9),inset_0_1px_0_rgba(255,255,255,.45)] [backface-visibility:hidden]"
      style={back ? { transform: 'rotateY(180deg)' } : undefined}
    >
      <img src={`/brand/services/${service.id}-tile.webp`} alt="" draggable="false" className="aspect-square w-full rounded-[1.6cqw] object-cover" />
      <div className="mt-[1.2cqw] flex items-center gap-[1cqw] px-[0.4cqw]">
        <span className={cx('grid h-[3.6cqw] w-[3.6cqw] shrink-0 place-items-center rounded-[1cqw] bg-gradient-to-br text-[1.7cqw] text-ink', service.tint)}>
          <i className={cx('fa-solid', service.icon)}></i>
        </span>
        <span className="truncate text-[1.8cqw] font-semibold text-white">{title}</span>
      </div>
      <div className="mx-[0.4cqw] mt-[1.2cqw] h-[0.7cqw] overflow-hidden rounded-full bg-white/15">
        {live && (
          <motion.div
            key={service.id}
            className="h-full rounded-full bg-gradient-to-r from-violet-deep via-violet to-violet-pink"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ delay: FLIP_S, duration: 2.6, ease: [0.45, 0, 0.2, 1] }}
          />
        )}
      </div>
      {/* Sheen once the face has landed */}
      {live && (
        <motion.span
          key={`sheen-${service.id}`}
          className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          initial={{ x: '-120%', skewX: -18 }}
          animate={{ x: '260%' }}
          transition={{ delay: FLIP_S * 0.85, duration: 0.9, ease: 'easeInOut' }}
        />
      )}
    </div>
  );
}

/**
 * Which service each face of the card shows, and the card's resting angle. Each change turns
 * the card half a turn (forwards for "next", backwards for "previous") so the hidden face
 * comes round with the new service on it.
 */
function useFlip(index, dir) {
  const [state, setState] = useState({ faces: [index, index], rot: 0, flips: 0 });
  useEffect(() => {
    setState((st) => {
      const showing = st.flips % 2; // 0: front face, 1: back face
      if (st.faces[showing] === index) return st;
      const faces = [...st.faces];
      faces[1 - showing] = index;
      return { faces, rot: st.rot + (dir >= 0 ? -180 : 180), flips: st.flips + 1 };
    });
  }, [index, dir]);
  return state;
}

/**
 * The card's angle is three things added up: the flip itself, a lean that builds up as the
 * slide's time runs out (the fingers start to turn it), and the visitor dragging the hand.
 */
function useCardAngle(flip, progress, reduce) {
  const flipAngle = useMotionValue(0);
  const drag = useMotionValue(0);
  const lean = useSpring(
    useTransform(progress, (p) => (reduce ? 0 : -30 * Math.pow(Math.max(0, (p - 0.45) / 0.55), 2.2))),
    { stiffness: 50, damping: 20 },
  );
  const total = useTransform([flipAngle, lean, drag], ([f, l, d]) => f + l + d);

  useEffect(() => {
    if (flip.flips === 0) return undefined;
    if (reduce) {
      flipAngle.set(flip.rot);
      return undefined;
    }
    // Carry on from exactly where the card is: fold the lean and any drag into the flip so
    // nothing snaps back, then let one spring (keeping the current velocity) take it round.
    const velocity = flipAngle.getVelocity() + lean.getVelocity() + drag.getVelocity();
    flipAngle.set(flipAngle.get() + lean.get() + drag.get());
    lean.jump(0);
    drag.jump(0);
    const controls = animate(flipAngle, flip.rot, { type: 'spring', stiffness: 46, damping: 13, mass: 1, velocity, restDelta: 0.01 });
    return () => controls.stop();
  }, [flip.flips, flip.rot, reduce, flipAngle, drag, lean]);

  return { total, drag };
}

function FlipCard({ flip, labels, angle, preview }) {
  const { faces, flips } = flip;
  const showing = flips % 2;
  return (
    <div
      className="absolute z-20 [perspective:1100px]"
      style={{ ...at(CARD.x, CARD.y), width: `${CARD.w}cqw`, height: `${CARD.h}cqw`, transform: 'translate(-50%, -50%)' }}
    >
      <motion.div className="relative h-full w-full will-change-transform [transform-style:preserve-3d]" style={{ rotateY: angle }}>
        {[0, 1].map((k) => {
          // While the hand is dragged, the hidden face already shows where the card is going.
          const id = k !== showing && preview != null ? preview : faces[k];
          return <CardFace key={k} service={SERVICES[id]} title={labels[id]} back={k === 1} live={k === showing} />;
        })}
      </motion.div>
    </div>
  );
}

/**
 * The hand follows the card's right edge, which (turning about the card's centre line) moves
 * in by (1 - |cos angle|) of half the card's width; the wrist twists and comes forward with it.
 * One function of the angle, so the flip, the lean and a drag all move the fingers the same way.
 */
function useHandMotion(angle) {
  const half = CARD.w / 2;
  const rad = (a) => (a * Math.PI) / 180;
  const x = useTransform(angle, (a) => `${-half * (1 - Math.abs(Math.cos(rad(a))))}cqw`);
  const y = useTransform(angle, (a) => `${-1.6 * Math.abs(Math.sin(rad(a)))}cqw`);
  const rotate = useTransform(angle, (a) => -12 * Math.abs(Math.sin(rad(a))));
  const scale = useTransform(angle, (a) => 1 + 0.06 * Math.abs(Math.sin(rad(a))));
  return { x, y, rotate, scale };
}

function HandLayer({ src, z, motionStyle, reduce }) {
  return (
    <div className="pointer-events-none absolute" style={{ ...at(HAND.left, HAND.top), width: `${HAND.size}cqw`, zIndex: z }} aria-hidden="true">
      <motion.div className="will-change-transform" style={reduce ? undefined : { ...motionStyle, originX: 0.4023, originY: 0.2822 }}>
        <motion.img
          src={src}
          alt=""
          draggable="false"
          className="block w-full drop-shadow-[0_3cqw_4cqw_rgba(10,0,30,.55)] [mask-image:linear-gradient(135deg,black_68%,transparent_92%)]"
          animate={reduce ? undefined : { x: ['0cqw', '0.3cqw', '0cqw'], y: ['0cqw', '0.5cqw', '0cqw'] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 1.4 }}
        />
      </motion.div>
    </div>
  );
}

function Scene({ index, dir, labels, progress, reduce, onFlip, onHold }) {
  const service = SERVICES[index];
  const flip = useFlip(index, dir);
  const { total, drag } = useCardAngle(flip, progress, reduce);
  const hand = useHandMotion(total);
  const [preview, setPreview] = useState(null);
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const tiltX = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), { stiffness: 60, damping: 16 });
  const tiltY = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), { stiffness: 60, damping: 16 });

  useEffect(() => {
    if (reduce) return undefined;
    const onMove = (e) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      mx.set(Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5)));
      my.set(Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce, mx, my]);

  // Drag the hand sideways to turn the card: left turns it on to the next service, right back
  // to the previous one. Let go once it is past edge-on and it flips; otherwise it settles back.
  const held = useRef(null);
  const n = SERVICES.length;
  const onGrab = (e) => {
    if (reduce) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const cqw = ref.current.getBoundingClientRect().width / 100;
    held.current = { x0: e.clientX, perDeg: (CARD.w / 2) * cqw / 90 };
    onHold(true);
  };
  const onDrag = (e) => {
    if (!held.current) return;
    const deg = Math.max(-170, Math.min(170, (e.clientX - held.current.x0) / held.current.perDeg));
    drag.set(deg);
    const target = deg < 0 ? (index + 1) % n : (index - 1 + n) % n;
    if (Math.abs(deg) > 4 && preview !== target) setPreview(target);
  };
  const onRelease = (e) => {
    if (!held.current) return;
    e.stopPropagation();
    held.current = null;
    onHold(false);
    const deg = drag.get();
    if (Math.abs(deg) > 85) {
      // The new face takes over from the preview straight away.
      setPreview(null);
      onFlip(deg < 0 ? 1 : -1);
    } else {
      animate(drag, 0, { type: 'spring', stiffness: 160, damping: 16, onComplete: () => setPreview(null) });
    }
  };

  const handStyle = { x: hand.x, y: hand.y, rotate: hand.rotate, scale: hand.scale };
  return (
    <div ref={ref} className="relative aspect-[5/4] w-full [container-type:inline-size] [perspective:1600px]">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { rotateX: tiltX, rotateY: tiltY }} aria-hidden="true">
        <div className="absolute h-[60cqw] w-[60cqw] rounded-full bg-violet-deep/35 blur-[10cqw]" style={at(CARD.x - 30, CARD.y - 30)}></div>
        <Rays reduce={reduce} pulse={flip.flips} />
        <Links key={`links-${service.id}`} id={service.id} />
        <AnimatePresence>
          {service.tools.map((icon, i) => (
            <ToolIcon key={`${service.id}-${icon}`} icon={icon} slot={SLOTS[i]} i={i} reduce={reduce} />
          ))}
        </AnimatePresence>
        <HandLayer src="/brand/services/hand-pinch.webp" z={15} motionStyle={handStyle} reduce={reduce} />
        <FlipCard flip={flip} labels={labels} angle={total} preview={preview} />
        <HandLayer src="/brand/services/hand-pinch-front.webp" z={30} motionStyle={handStyle} reduce={reduce} />
      </motion.div>
      {/* Grab handle over the hand (the image box itself is mostly empty) */}
      {!reduce && (
        <motion.div
          className="absolute z-40 cursor-grab touch-none rounded-[40%] active:cursor-grabbing"
          style={{ left: `${HAND.left + 0.33 * HAND.size}cqw`, top: `${HAND.top + 0.18 * HAND.size}cqw`, width: `${0.42 * HAND.size}cqw`, height: `${0.42 * HAND.size}cqw`, x: hand.x, y: hand.y }}
          onPointerDown={onGrab}
          onPointerMove={onDrag}
          onPointerUp={onRelease}
          onPointerCancel={onRelease}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/* ---------- Copy ---------- */

function Copy({ service, dir, onOrder }) {
  const { t, m } = useI18n();
  const copy = m.services[service.id];
  const item = {
    hidden: { opacity: 0, x: 28 * dir },
    show: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE } },
    exit: { opacity: 0, x: -20 * dir, transition: { duration: 0.25 } },
  };
  return (
    <motion.div
      key={service.id}
      initial="hidden"
      animate="show"
      exit="exit"
      variants={{ show: { transition: { staggerChildren: 0.07 } }, exit: { transition: { staggerChildren: 0.03 } } }}
    >
      <motion.h3
        variants={item}
        className="text-[2.6rem] font-light leading-[1.02] tracking-tight text-white sm:text-6xl xl:text-7xl rtl:leading-[1.25]"
      >
        {copy.title}
      </motion.h3>
      <motion.p variants={item} className="mt-4 max-w-lg text-lg text-white/85 sm:text-xl">
        {copy.outcome}
      </motion.p>
      <motion.ul variants={item} className="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {copy.includes.map((x) => (
          <li key={x} className="flex items-center gap-2.5 text-sm text-white sm:text-base">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-violet-light/60 bg-violet/20 text-[9px] text-violet-light">
              <i className="fa-solid fa-check"></i>
            </span>
            {x}
          </li>
        ))}
      </motion.ul>
      <motion.dl variants={item} className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
        <div>
          <dt className="text-xs font-semibold text-mist">{t('home.servicesTakes')}</dt>
          <dd className="mt-1 text-2xl font-semibold text-white">{copy.takes}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-mist">{t('home.servicesFrom')}</dt>
          <dd className="mt-1 text-2xl font-semibold text-white">
            {fmt(DEFAULT_PRICES[service.id])} <span className="text-sm font-medium text-mist">{t('common.currency')}</span>
          </dd>
        </div>
      </motion.dl>
      <motion.div variants={item} className="mt-8">
        <button onClick={() => onOrder(service.id)} className="btn-violet group px-7 py-3.5 text-base">
          {t('home.orderNow')}
          <ForwardArrow className="transition-transform duration-300 group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
        </button>
      </motion.div>
    </motion.div>
  );
}

/* ---------- Rail ---------- */

function RailItem({ i, active, progress, label, onSelect }) {
  const scaleX = useTransform(progress, (p) => (active ? p : 0));
  return (
    <button
      role="tab"
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      onClick={() => onSelect(i)}
      className="group flex-1 pt-4 text-start"
    >
      <span className="relative block h-0.5 overflow-hidden rounded-full bg-white/15">
        <motion.span
          className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-violet-light to-violet-pink rtl:origin-right"
          style={{ scaleX }}
        />
      </span>
      <span className="mt-3 flex items-baseline gap-2">
        <span className={cx('text-sm font-semibold tabular-nums transition-colors', active ? 'text-white' : 'text-white/40 group-hover:text-white/70')}>
          {pad(i + 1)}
        </span>
        <span className={cx('hidden truncate text-sm transition-colors md:inline', active ? 'text-white' : 'text-white/40 group-hover:text-white/70')}>
          {label}
        </span>
      </span>
    </button>
  );
}

function useTabVisible() {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return visible;
}

/* ---------- Section ---------- */

function Showcase({ onOrder }) {
  const { t, m, lang } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const onScreen = useInView(ref, { amount: 0.35 });
  const tabVisible = useTabVisible();
  // index: the active service; turn: counts changes; dir: which way the card turns.
  const [{ index, turn, dir }, setDial] = useState({ index: 0, turn: 0, dir: 1 });
  const [hovered, setHovered] = useState(false); // reading the copy
  const [holding, setHolding] = useState(false); // dragging the hand
  const progress = useMotionValue(0);
  const n = SERVICES.length;
  const rtl = lang === 'ar';
  const service = SERVICES[index];

  // forceDir: the direction the card turns (a dragged hand decides it); otherwise forwards
  // unless going back one.
  const go = (target, forceDir) => {
    progress.set(0);
    setDial((d) => {
      const i = ((target % n) + n) % n;
      if (i === d.index) return d;
      const back = (d.index - i + n) % n === 1;
      return { index: i, turn: d.turn + 1, dir: forceDir ?? (back ? -1 : 1) };
    });
  };
  const step = (d) => go(index + d, d);

  // Auto-advance (clockwise) while the section is on screen and nobody is pointing at it.
  const playing = !reduce && onScreen && tabVisible && !hovered && !holding;
  useEffect(() => {
    if (!playing) return undefined;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const p = progress.get() + (now - last) / SLIDE_MS;
      last = now;
      if (p >= 1) {
        progress.set(0);
        setDial((d) => ({ index: (d.index + 1) % n, turn: d.turn + 1, dir: 1 }));
      } else {
        progress.set(p);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, progress, n]);

  // Swipe on touch screens (mirrored in RTL).
  const touchX = useRef(null);
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse') touchX.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (touchX.current == null) return;
    const dx = e.clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    step((dx < 0) !== rtl ? 1 : -1);
  };
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    step((e.key === 'ArrowRight') !== rtl ? 1 : -1);
  };

  usePreloadArt();
  const labels = useMemo(() => SERVICES.map((s) => m.services[s.id].short), [m]);

  return (
    <section
      aria-labelledby="services-title"
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (touchX.current = null)}
      className="relative isolate mx-[calc(50%-50vw)] touch-pan-y overflow-hidden"
    >
      {/* Its own tint fades in and out, so the section has no edges against the page */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_9rem,black_calc(100%-9rem),transparent)]"
        style={{ backgroundColor: SCENE_BG }}
        aria-hidden="true"
      ></div>
      <h2 id="services-title" className="sr-only">
        {t('home.servicesTitle')}
      </h2>
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true"></div>

      <div className="container-site relative pt-10 lg:pt-16">
        <div className="grid items-center gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
          <div role="tabpanel" aria-live="polite" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
            <div className="mb-6 flex items-center gap-3 text-sm font-semibold text-mist">
              <span className="h-1.5 w-1.5 rounded-full bg-violet shadow-violet-sm"></span>
              {t('home.servicesKicker')}
              <span dir="ltr" className="tabular-nums text-white/50">
                {pad(index + 1)} / {pad(n)}
              </span>
            </div>
            <div className="min-h-[27rem] sm:min-h-[24rem]">
              <AnimatePresence mode="wait" initial={false}>
                <Copy key={service.id} service={service} dir={rtl ? -dir : dir} onOrder={onOrder} />
              </AnimatePresence>
            </div>
          </div>

          <div className="order-first -mx-4 w-[calc(100%+2rem)] sm:mx-auto sm:w-full sm:max-w-[40rem] lg:order-none lg:max-w-none" aria-hidden="true">
            <Scene
              index={index}
              dir={dir}
              labels={labels}
              progress={progress}
              reduce={reduce}
              onFlip={(d) => go(index + d, d)}
              onHold={setHolding}
            />
          </div>
        </div>

        {/* 01-04 rail + arrows */}
        <div className="relative flex items-end gap-4 pb-8 pt-4 lg:pb-12">
          <div role="tablist" aria-label={t('home.servicesTitle')} onKeyDown={onKeyDown} className="flex flex-1 gap-3 sm:gap-5">
            {SERVICES.map((s, i) => (
              <RailItem key={s.id} i={i} active={i === index} progress={progress} label={labels[i]} onSelect={go} />
            ))}
          </div>
          <div className="flex shrink-0 gap-2">
            {[-1, 1].map((d) => (
              <button
                key={d}
                onClick={() => step(d)}
                aria-label={t(d < 0 ? 'home.servicesPrev' : 'home.servicesNext')}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-sm text-white backdrop-blur transition-colors hover:border-violet-light/60 hover:bg-violet/20"
              >
                <i className={cx('fa-solid', (d < 0) !== rtl ? 'fa-arrow-left' : 'fa-arrow-right')}></i>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ServicesShowcase(props) {
  // App's page-level <AnimatePresence initial={false}> would skip this section's entrances.
  return (
    <PresenceContext.Provider value={null}>
      <Showcase {...props} />
    </PresenceContext.Provider>
  );
}
