import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// One Lenis instance for the whole site. Everything that scrolls the window programmatically
// goes through smoothScrollTo() so Lenis and native smooth scrolling never fight.
let lenis = null;

export function startSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.15, // follows the wheel closely, so scrolling feels light, not floaty
    allowNestedScroll: true, // inner scroll areas (e.g. the project chat) keep their own scrolling
  });
  return lenis;
}

export function stopSmoothScroll() {
  lenis?.destroy();
  lenis = null;
}

/**
 * Scroll the window to a y position, an element or a selector.
 * Options: duration (s), easing (t => t), offset (px), immediate, onComplete.
 */
export function smoothScrollTo(target, { duration, easing, offset = 0, immediate = false, onComplete } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { duration, easing, offset, immediate, onComplete });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  const top = typeof target === 'number' ? target : (el?.getBoundingClientRect().top ?? 0) + window.scrollY;
  window.scrollTo({ top: top + offset, behavior: immediate ? 'auto' : 'smooth' });
  onComplete?.();
}
