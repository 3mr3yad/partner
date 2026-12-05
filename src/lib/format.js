// Fixed locale so numbers always render as "4,500" in both languages.
export const fmt = (n) => Number(n).toLocaleString('en-US');

export const mmss = (totalSeconds) => {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
};

export const cx = (...classes) => classes.filter(Boolean).join(' ');
