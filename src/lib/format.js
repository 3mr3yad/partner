// Fixed locale so prices always render as "4,500" (the default locale on an
// Arabic browser would switch to Arabic-Indic digits).
export const fmt = (n) => Number(n).toLocaleString('en-US');

export const egp = (n) => `${fmt(n)} ج.م`;

export const mmss = (totalSeconds) => {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
};

export const cx = (...classes) => classes.filter(Boolean).join(' ');
