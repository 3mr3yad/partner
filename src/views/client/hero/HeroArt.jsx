import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useI18n } from '../../../i18n/I18nProvider';
import { cx } from '../../../lib/format';
import { EASE } from '../../../lib/motion';

/*
 * The hero artwork: the brand render cut into a grid of squares.
 *
 * Two drivers move the pieces:
 *  - The loop ("film"): assemble -> hold (card story) -> scatter -> next pattern. Runs on its own.
 *  - The scroll story (desktop): `story.explode` (0..1) splits the mark into four labelled groups,
 *    and the cards follow `story.stage` / `story.meter`. While the story is active the loop holds.
 *
 * The render (public/brand/hero-mark.webp, 845x605) has the two status cards baked in. The live
 * cards are sized in cqw of the art box so they cover the baked ones exactly at any width
 * (1cqw = 8.45px of the source), and use physical left/top because the image isn't mirrored in RTL.
 * On small screens the cards grow by --card-k (CSS `scale`, so it composes with Framer's transform)
 * from their outer corner, which keeps them readable and still covering the baked ones.
 * TODO(brand): replace with a clean transparent render from the identity kit.
 */
const ART_SRC = '/brand/hero-mark.webp';
const ART_W = 845;
const ART_H = 605;
const ART_CARD =
  'absolute z-30 flex items-center border border-white/25 bg-ink-3/95 shadow-[0_20px_50px_-20px_rgba(0,0,0,.9)]';

const COLS = 7; // 7x5 keeps each piece close to a true square (120.7 x 121px of the source)
const ROWS = 5;
const ASSEMBLE = { duration: 0.95, maxDelay: 1.05 };
const SCATTER = { duration: 0.7, maxDelay: 0.5 };
const HOLD_MS = 6000;
const ASSEMBLE_MS = (ASSEMBLE.duration + ASSEMBLE.maxDelay) * 1000 + 100;
const SCATTER_MS = (SCATTER.duration + SCATTER.maxDelay) * 1000 + 50;
const SCATTER_EASE = [0.55, 0, 0.85, 0.35];
const HOME = { x: '0%', y: '0%', rotate: 0, scale: 1, opacity: 1 };

// Baked-in cards in source px (x, y, w, h). Pieces under them never move (hover or explode),
// so the baked cards can't peek out from behind the live ones.
const CARD_RECTS = [
  [-63, 42, 299, 98],
  [537, 437, 264, 81],
];
const overlaps = (x, y, w, h) => CARD_RECTS.some(([cx0, cy0, cw, ch]) => x < cx0 + cw && x + w > cx0 && y < cy0 + ch && y + h > cy0);

/*
 * Exploded view: four groups (quadrants), one per service. Offsets are in cqw of the art width.
 * gx/gy: the direction the group travels; label: where its tag sits (cqw, before travel).
 */
const GROUPS = [
  { id: 'design', icon: 'fa-pen-ruler', gx: -1, gy: -1, label: { left: 25, top: 23 } },
  { id: 'video', icon: 'fa-clapperboard', gx: 1, gy: -1, label: { left: 67, top: 7 } },
  { id: 'web', icon: 'fa-code', gx: -1, gy: 1, label: { left: 7, top: 49 } },
  { id: 'brand', icon: 'fa-wand-magic-sparkles', gx: 1, gy: 1, label: { left: 60, top: 40 } },
];
const SPLIT_COL = 3; // columns 0..3 go left, 4..6 right
const SPLIT_ROW = 2; // rows 0..2 go up, 3..4 down
const GROUP_TRAVEL = { x: 7, y: 6 }; // cqw
const INNER_SPREAD = 1.6; // cqw between pieces inside a group

function groupOf(c, r) {
  const left = c <= SPLIT_COL;
  const top = r <= SPLIT_ROW;
  return GROUPS[(left ? 0 : 1) + (top ? 0 : 2)];
}

// Small seeded RNG so each cycle's scatter is stable across re-renders.
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/*
 * Each pattern gives a piece's scattered pose (x/y in % of the piece) and its landing order (0..1).
 * u, v: column/row position 0..1; dx, dy: offset from the centre; rand: 0..1.
 */
const PATTERNS = [
  // Burst: from the centre outwards
  ({ dx, dy, rand }) => {
    const a = Math.atan2(dy, dx || 0.01) + (rand() - 0.5) * 1.3;
    const fly = 160 + rand() * 240;
    return {
      pose: { x: Math.cos(a) * fly, y: Math.sin(a) * fly, rotate: (rand() - 0.5) * 90, scale: 0.35 + rand() * 0.45 },
      order: Math.hypot(dx / 3, dy / 2) / Math.SQRT2,
    };
  },
  // Diagonal sweep from the top-left
  ({ u, v, rand }) => ({
    pose: { x: -(220 + rand() * 220), y: -(160 + rand() * 160), rotate: -30 - rand() * 50, scale: 0.4 + rand() * 0.3 },
    order: (u + v) / 2,
  }),
  // Rain: pieces drop in and stack up from the bottom
  ({ u, v, rand }) => ({
    pose: { x: (rand() - 0.5) * 40, y: -(380 + rand() * 260), rotate: (rand() - 0.5) * 40, scale: 0.9 },
    order: (1 - v) * 0.6 + u * 0.3 + rand() * 0.1,
  }),
  // Swirl: pieces orbit in around the centre
  ({ dx, dy, rand }) => {
    const a = Math.atan2(dy, dx || 0.01);
    const t = a + Math.PI / 2; // tangential
    const fly = 220 + rand() * 120;
    return {
      pose: { x: Math.cos(t) * fly, y: Math.sin(t) * fly, rotate: 140 + rand() * 80, scale: 0.25 + rand() * 0.25 },
      order: (a + Math.PI) / (2 * Math.PI),
    };
  },
  // Slide: rows glide in from alternating sides
  ({ u, v, r }) => {
    const side = r % 2 ? 1 : -1;
    return {
      pose: { x: side * (420 + (side > 0 ? 1 - u : u) * 300), y: 0, rotate: 0, scale: 1 },
      order: v * 0.45 + (side > 0 ? u : 1 - u) * 0.55,
    };
  },
];

/** Scattered poses + landing order for every piece in a given cycle. */
function layoutFor(cycle) {
  const pattern = PATTERNS[cycle % PATTERNS.length];
  const rand = rng(cycle * 9973 + 17);
  const out = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const { pose, order } = pattern({
        c,
        r,
        u: c / (COLS - 1),
        v: r / (ROWS - 1),
        dx: c - (COLS - 1) / 2,
        dy: r - (ROWS - 1) / 2,
        rand,
      });
      out.push({
        pose: { x: `${pose.x}%`, y: `${pose.y}%`, rotate: pose.rotate, scale: pose.scale, opacity: 0 },
        order: Math.min(1, Math.max(0, order + (rand() - 0.5) * 0.12)),
      });
    }
  }
  return out;
}

/** Static per-piece geometry: grid slot, lock state and exploded-view offsets. */
const PIECES = (() => {
  const list = [];
  const groupCentre = (lo, hi) => (lo + hi) / 2;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const locked = overlaps((c * ART_W) / COLS, (r * ART_H) / ROWS, ART_W / COLS, ART_H / ROWS);
      const g = groupOf(c, r);
      const gc = c <= SPLIT_COL ? groupCentre(0, SPLIT_COL) : groupCentre(SPLIT_COL + 1, COLS - 1);
      const gr = r <= SPLIT_ROW ? groupCentre(0, SPLIT_ROW) : groupCentre(SPLIT_ROW + 1, ROWS - 1);
      list.push({
        i: r * COLS + c,
        c,
        r,
        locked,
        ex: locked ? 0 : g.gx * GROUP_TRAVEL.x + (c - gc) * INNER_SPREAD,
        ey: locked ? 0 : g.gy * GROUP_TRAVEL.y + (r - gr) * INNER_SPREAD,
        tilt: locked ? 0 : g.gx * g.gy * 4,
      });
    }
  }
  return list;
})();

function Piece({ piece, target, transition, px, py, hover, explode }) {
  const { c, r, locked, ex, ey, tilt } = piece;
  const size = `${COLS * 100}% ${ROWS * 100}%`;
  const pos = `${(c / (COLS - 1)) * 100}% ${(r / (ROWS - 1)) * 100}%`;
  const tx = (c + 0.5) / COLS - 0.5;
  const ty = (r + 0.5) / ROWS - 0.5;

  // Hover: pieces near the cursor lift towards the viewer and glow. They grow more than they
  // move, so neighbours overlap instead of opening gaps. Off while the mark is exploded.
  const force = useTransform([px, py, hover, explode], ([x, y, h, e]) => {
    if (locked) return 0;
    const d = Math.hypot((tx - x) * (ART_W / ART_H), ty - y);
    return Math.max(0, 1 - d / 0.42) * h * (1 - e);
  });
  const angle = useTransform([px, py], ([x, y]) => Math.atan2(ty - y, (tx - x) * (ART_W / ART_H)));
  // Hover offset is in px, exploded offset in cqw (scales with the art).
  const x = useTransform([force, angle, explode], ([f, a, e]) => `calc(${Math.cos(a) * f * 5}px + ${e * ex}cqw)`);
  const y = useTransform([force, angle, explode], ([f, a, e]) => `calc(${Math.sin(a) * f * 5}px + ${e * ey}cqw)`);
  const rotate = useTransform(explode, (e) => e * tilt);
  const scale = useTransform([force, explode], ([f, e]) => 1 + f * 0.09 - e * 0.05);
  const glow = useTransform([force, explode], ([f, e]) => Math.max(f * 0.45, e * 0.12));
  const edge = useTransform([force, explode], ([f, e]) => Math.min(1, Math.max(f * 1.4, locked ? 0 : e * 0.75)));
  const zIndex = useTransform(force, (f) => Math.round(f * 20));

  return (
    <motion.div
      className="absolute"
      style={{ left: `${(c / COLS) * 100}%`, top: `${(r / ROWS) * 100}%`, width: `${100 / COLS}%`, height: `${100 / ROWS}%`, zIndex }}
      initial={false}
      animate={target}
      transition={transition}
    >
      <motion.div
        // Each piece carries its own slice of the edge-feather mask, so it stays visible in flight.
        className="hero-art-mask relative h-full w-full"
        style={{
          x,
          y,
          rotate,
          scale,
          backgroundImage: `url(${ART_SRC})`,
          backgroundSize: size,
          backgroundPosition: pos,
          WebkitMaskSize: `${size}, ${size}`,
          maskSize: `${size}, ${size}`,
          WebkitMaskPosition: `${pos}, ${pos}`,
          maskPosition: `${pos}, ${pos}`,
        }}
      >
        <motion.span
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(222,120,255,.75),transparent_70%)]"
          style={{ opacity: glow }}
        />
        <motion.span
          className="absolute inset-0 rounded-[3px] border border-violet-light/80 shadow-[0_0_24px_rgba(211,120,251,.55),inset_0_0_14px_rgba(211,120,251,.35)]"
          style={{ opacity: edge }}
        />
      </motion.div>
    </motion.div>
  );
}

/** Mounts a piece at its first scattered pose, then hands control to the loop on the next frame. */
function PieceWithStart({ first, target, transition, ...props }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return <Piece {...props} target={mounted ? target : first} transition={mounted ? transition : { duration: 0 }} />;
}

/** Service tags that ride along with their group in the exploded view. */
function GroupLabel({ group, explode }) {
  const { t } = useI18n();
  const left = useTransform(explode, (e) => `${group.label.left + e * group.gx * GROUP_TRAVEL.x}cqw`);
  const top = useTransform(explode, (e) => `${group.label.top + e * group.gy * GROUP_TRAVEL.y}cqw`);
  const opacity = useTransform(explode, [0.55, 0.9], [0, 1]);
  const scale = useTransform(explode, [0.55, 0.9], [0.85, 1]);
  return (
    <motion.span
      style={{ left, top, opacity, scale }}
      className="absolute z-30 flex items-center gap-[0.9cqw] whitespace-nowrap rounded-full border border-violet-light/60 bg-ink-3/95 px-[1.6cqw] py-[0.8cqw] text-[1.75cqw] font-semibold text-white shadow-violet"
    >
      <i className={cx('fa-solid text-violet-light', group.icon)}></i>
      {t(`home.hero.groups.${group.id}`)}
    </motion.span>
  );
}

const STORY_TITLES = ['home.hero.story.brief', 'home.hero.story.matching', 'home.hero.inProgress', 'home.hero.completed'];

/**
 * The two status cards. In the loop they play their own story (progress to 100%, then approved);
 * in the scroll story they follow `story.meter` and `story.stage`.
 */
function HeroCards({ instant, story }) {
  const { t } = useI18n();
  const progress = useMotionValue(instant ? 100 : 0);
  const width = useTransform(progress, (v) => `${v}%`);
  const [pct, setPct] = useState(instant ? 100 : 0);
  const [loopDone, setLoopDone] = useState(!!instant);
  const storyActive = !!story?.active;
  const meter = story?.meter;

  useEffect(() => {
    if (instant) return undefined;
    if (storyActive && meter) {
      const sync = (v) => {
        progress.set(v);
        setPct(Math.round(v));
      };
      sync(meter.get());
      return meter.on('change', sync);
    }
    const controls = animate(progress, 100, {
      delay: 0.5,
      duration: 2.8,
      ease: [0.45, 0, 0.2, 1],
      onUpdate: (v) => setPct(Math.round(v)),
      onComplete: () => setLoopDone(true),
    });
    return () => controls.stop();
  }, [instant, storyActive, meter, progress]);

  const done = storyActive ? story.stage === 3 : loopDone;
  const titleKey = storyActive ? STORY_TITLES[story.stage] : done ? 'home.hero.completed' : 'home.hero.inProgress';

  const card = {
    initial: { opacity: 0, scale: 0.92, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.96, transition: { duration: 0.2 } },
    transition: { type: 'spring', stiffness: 260, damping: 20 },
  };
  const swap = {
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
    transition: { duration: 0.25 },
  };

  return (
    <>
      {/* Project progress */}
      <motion.div {...card} className={cx(ART_CARD, 'origin-top-left [scale:var(--card-k,1)] left-[-7.4cqw] top-[5cqw] h-[11.6cqw] w-[35.4cqw] gap-[1.9cqw] rounded-[2cqw] px-[2.3cqw]')}>
        <span className="relative grid h-[4.9cqw] w-[4.9cqw] shrink-0 place-items-center rounded-full border border-white/40 bg-gradient-to-br from-violet-light to-violet-deep shadow-violet">
          {!done && <span className="absolute inset-0 animate-ping rounded-full bg-violet/40"></span>}
          <i className={cx('fa-solid relative text-[1.7cqw] text-white', done ? 'fa-check' : 'fa-play ms-[0.3cqw]')}></i>
        </span>
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={titleKey} {...swap} className="truncate text-[2.05cqw] font-semibold leading-tight text-white">
              {t(titleKey)}
            </motion.div>
          </AnimatePresence>
          <div className="mt-[1.1cqw] flex items-center gap-[1.3cqw]">
            <div className="h-[1.05cqw] flex-1 overflow-hidden rounded-full bg-white/15">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-violet-deep to-violet-light" style={{ width }} />
            </div>
            <span dir="ltr" className="w-[4.6cqw] text-end text-[1.65cqw] font-bold tabular-nums text-white">
              {pct}%
            </span>
          </div>
        </div>
      </motion.div>

      {/* Review status */}
      <motion.div
        {...card}
        transition={{ ...card.transition, delay: 0.15 }}
        className={cx(ART_CARD, 'origin-bottom-right [scale:var(--card-k,1)] left-[63.5cqw] top-[51.7cqw] h-[9.6cqw] w-[31.2cqw] gap-[2cqw] rounded-[2cqw] px-[2.3cqw]', done && 'border-violet-light/60')}
      >
        <span className="relative grid h-[4.4cqw] w-[4.4cqw] shrink-0 place-items-center">
          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.span
                key="ok"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                className="absolute inset-0 grid place-items-center rounded-full bg-gradient-to-br from-violet-light to-violet shadow-violet"
              >
                <i className="fa-solid fa-check text-[1.9cqw] text-ink"></i>
              </motion.span>
            ) : (
              <motion.span
                key="wait"
                exit={{ scale: 0, transition: { duration: 0.15 } }}
                className="absolute inset-0 grid place-items-center rounded-full border-2 border-dashed border-violet-light/70"
              >
                <i className="fa-solid fa-hourglass-half animate-pulse text-[1.6cqw] text-violet-light"></i>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={done ? 'ok' : 'wait'} {...swap} className="truncate text-[2.2cqw] font-semibold text-white">
            {t(done ? 'home.hero.approved' : 'home.hero.inReview')}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </>
  );
}

/** Sparks drifting up around the mark, pure CSS so they cost nothing while the loop runs. */
function Sparks() {
  const sparks = useMemo(() => {
    const rand = rng(42);
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${8 + rand() * 84}%`,
      top: `${45 + rand() * 50}%`,
      size: 2 + rand() * 3,
      style: {
        '--drift': `${(rand() - 0.5) * 80}px`,
        '--dur': `${6 + rand() * 6}s`,
        '--delay': `${-rand() * 12}s`,
      },
    }));
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {sparks.map((s) => (
        <span
          key={s.id}
          className="hero-spark absolute rounded-full bg-violet-light shadow-[0_0_10px_2px_rgba(211,120,251,.7)]"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, ...s.style }}
        />
      ))}
    </div>
  );
}

/** One light sweep across the mark. Re-key it to play again. */
function Shine() {
  return (
    <div className="hero-art-mask pointer-events-none absolute inset-0 z-20 overflow-hidden">
      <motion.div
        className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent"
        initial={{ left: '-40%' }}
        animate={{ left: '120%' }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />
    </div>
  );
}

/**
 * Invites the visitor to tap the mark (which breaks it apart and rebuilds it). Always on show;
 * dims a little while the mark is being built, when a tap does nothing. Sits at the bottom of
 * the art, clear of both cards (just below the art on phones, where the cards are enlarged);
 * sized in px so it stays readable.
 */
function TapHint({ ready }) {
  const { t } = useI18n();
  const [touch] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches);
  return (
    <motion.span
      initial={{ opacity: 0, y: 8, scale: 0.9 }}
      animate={{ opacity: ready ? 1 : 0.6, y: 0, scale: ready ? 1 : 0.96 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, opacity: { duration: 0.4 } }}
      className="pointer-events-none absolute left-1/2 top-[calc(100%+6px)] z-30 flex -translate-x-1/2 sm:bottom-[1.5cqw] sm:left-[38%] sm:top-auto items-center gap-2 whitespace-nowrap rounded-full border border-violet-light/50 bg-ink-3/95 py-1.5 pe-4 ps-1.5 text-xs font-semibold text-white shadow-violet sm:text-sm"
    >
      <span className="relative grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-violet-light to-violet sm:h-8 sm:w-8">
        <span className="absolute inset-0 animate-ping rounded-full bg-violet-light/50 [animation-duration:1.8s]"></span>
        <motion.i
          className="fa-solid fa-hand-pointer relative text-[13px] text-ink sm:text-sm"
          animate={{ scale: [1, 0.78, 1], y: [0, 2, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', times: [0, 0.2, 0.45] }}
        />
      </span>
      {t(`home.hero.tapHint.${touch ? 'tap' : 'click'}`)}
    </motion.span>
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

/**
 * @param story null for the plain loop, or { active, stage, explode, meter, drift } from the
 *   scroll story (motion values for explode 0..1, meter 0..100, drift px).
 */
export default function HeroArt({ story = null }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const onScreen = useInView(ref, { amount: 0.25 });
  const tabVisible = useTabVisible();
  const playing = !reduce && onScreen && tabVisible;
  const storyActive = !!story?.active;

  const noExplode = useMotionValue(0);
  const explode = story?.explode ?? noExplode;
  const [exploded, setExploded] = useState(false);
  useMotionValueEvent(explode, 'change', (e) => setExploded(e > 0.002));

  // Pointer position over the art (-0.5..0.5), shared by the tilt and the lifting pieces.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), spring);
  const hoverTarget = useMotionValue(0);
  const hover = useSpring(hoverTarget, { stiffness: 160, damping: 20 });

  // The loop: cycle n assembles from layout n and scatters into layout n + 1.
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState(reduce ? 'hold' : 'assemble');
  const [pointerIn, setPointerIn] = useState(false);
  const [lifted, setLifted] = useState(false); // stays true until lifted pieces have settled

  // Reduced motion: show the finished still (detection can land a render late).
  useEffect(() => {
    if (reduce) setPhase('hold');
  }, [reduce]);

  // The scroll story needs the mark whole: pull scattering pieces straight back in.
  useEffect(() => {
    if (storyActive) setPhase((p) => (p === 'scatter' ? 'assemble' : p));
  }, [storyActive]);

  const current = useMemo(() => layoutFor(cycle), [cycle]);
  const next = useMemo(() => layoutFor(cycle + 1), [cycle]);

  useEffect(() => {
    if (phase === 'hold' && (pointerIn || storyActive || !playing)) return undefined; // hold while someone is engaged
    if (phase !== 'hold' && !playing && !storyActive) return undefined;
    const [ms, step] = {
      assemble: [ASSEMBLE_MS, () => setPhase('hold')],
      hold: [HOLD_MS, () => setPhase('scatter')],
      scatter: [
        SCATTER_MS,
        () => {
          setCycle((n) => n + 1);
          setPhase('assemble');
        },
      ],
    }[phase];
    const id = setTimeout(step, ms);
    return () => clearTimeout(id);
  }, [phase, playing, pointerIn, storyActive]);

  // Lift only while the mark is whole.
  useEffect(() => {
    const on = phase === 'hold' && pointerIn;
    hoverTarget.set(on ? 1 : 0);
    if (on) setLifted(true);
  }, [phase, pointerIn, hoverTarget]);

  const settleTimer = useRef();
  useEffect(() => () => clearTimeout(settleTimer.current), []);

  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
    if (!pointerIn) {
      clearTimeout(settleTimer.current);
      setPointerIn(true);
    }
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
    setPointerIn(false);
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => setLifted(false), 700);
  };
  // Clicking the whole mark skips straight to the next scene (not during the scroll story).
  const canSkip = !reduce && !storyActive && phase === 'hold';
  const skip = () => {
    if (!canSkip) return;
    setPhase('scatter');
  };

  // At rest the single image hides any hairline seams between pieces.
  const showWhole = reduce || (phase === 'hold' && !lifted && !exploded);

  return (
    <div
      ref={ref}
      className={cx('relative [--card-k:1.55] [perspective:1400px] sm:[--card-k:1.3] lg:[--card-k:1]', canSkip && 'cursor-pointer')}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={skip}
      aria-hidden="true"
    >
      <motion.div style={{ rotateX, rotateY, x: story?.drift }}>
        <motion.div
          className="relative will-change-transform [container-type:inline-size]"
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="relative">
            <img
              src={ART_SRC}
              width={ART_W}
              height={ART_H}
              alt=""
              fetchpriority="high"
              draggable="false"
              className={cx('hero-art-mask relative z-10 block h-auto w-full select-none', showWhole ? 'opacity-100' : 'opacity-0')}
            />
            {!reduce && (
              <div className="absolute inset-0">
                {PIECES.map((p) => {
                  const scattering = phase === 'scatter';
                  const target = scattering ? next[p.i].pose : HOME;
                  const transition = scattering
                    ? { delay: (1 - next[p.i].order) * SCATTER.maxDelay, duration: SCATTER.duration, ease: SCATTER_EASE }
                    : { delay: current[p.i].order * ASSEMBLE.maxDelay, duration: ASSEMBLE.duration, ease: EASE };
                  return (
                    <PieceWithStart
                      key={p.i}
                      piece={p}
                      first={current[p.i].pose}
                      target={target}
                      transition={transition}
                      px={px}
                      py={py}
                      hover={hover}
                      explode={explode}
                    />
                  );
                })}
              </div>
            )}

            {!reduce && (
              <>
                {/* Breathing aura behind the mark */}
                <motion.div
                  className="pointer-events-none absolute inset-[6%] z-20 rounded-full bg-[radial-gradient(closest-side,rgba(182,81,252,.45),rgba(182,81,252,.12)_55%,transparent)] will-change-[opacity]"
                  animate={{ opacity: phase === 'hold' ? [0.1, 0.35, 0.1] : 0.05 }}
                  transition={phase === 'hold' ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.4 }}
                />
                {phase === 'hold' && !storyActive && <Shine key={`shine-${cycle}`} />}
                {storyActive && story.stage === 3 && <Shine key="shine-approved" />}
                <Sparks />
              </>
            )}
          </div>

          {story && GROUPS.map((g) => <GroupLabel key={g.id} group={g} explode={explode} />)}

          {!reduce && !storyActive && <TapHint ready={canSkip} />}

          <AnimatePresence>{phase === 'hold' && <HeroCards key={`cards-${cycle}`} instant={reduce} story={story} />}</AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}
