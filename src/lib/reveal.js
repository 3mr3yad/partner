import { useEffect, useState } from 'react';

// The preloader in index.html covers the page until the app is ready, then fires
// "idea:reveal" as it opens. Entrance animations wait for that so they play in view,
// not hidden under the preloader.
const isRevealed = () => typeof window === 'undefined' || window.__ideaRevealed === true || !document.getElementById('ip');

export function useRevealed() {
  const [revealed, setRevealed] = useState(isRevealed);
  useEffect(() => {
    if (revealed) return undefined;
    const on = () => setRevealed(true);
    window.addEventListener('idea:reveal', on);
    if (isRevealed()) on();
    return () => window.removeEventListener('idea:reveal', on);
  }, [revealed]);
  return revealed;
}
