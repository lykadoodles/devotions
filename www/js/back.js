import { META } from './plan.js';
// Android back button. Without this, Android closes Lamp on any screen.
// 1. A pop-up is open → close it (the top one).
// 2. Lamp has screens to go back to → go back.
//    Otherwise (opened from a widget or notification) → go up one level.
// 3. On Today with nothing open → put Lamp in the background (it isn't closed,
//    so it opens again where it was).
let depth = 0;          // screens visited inside Lamp that back can return to
let goingBack = false;
let replacing = false;
addEventListener('hashchange', () => {
  if (replacing) { replacing = false; return; }
  if (goingBack) { goingBack = false; depth = Math.max(0, depth - 1); } else depth++;
});

const HOME = '#/today';

// One level up from a screen, for when there's no history to go back to
export function parentOf(hash) {
  const [, view, a, b] = (hash || '').split('/');
  switch (view) {
    case 'notebook': return a ? '#/notebook' : '#/journey';
    case 'journal': return '#/journey';
    case 'bible': return b && META?.books?.[+a]?.verses?.length > 1 ? `#/bible/${a}` : a ? '#/bible' : HOME; // one-chapter books have no book page
    case 'planner': return a && !/^\d{4}-/.test(a) ? '#/planner' : HOME;
    case 'day': return '#/journey';
    case 'challenge': return a ? '#/challenge' : HOME;
    default: return HOME; // read, pray, catchup and the other tabs
  }
}

function closeTopOverlay() {
  const all = [...document.querySelectorAll('.overlay')];
  const o = all[all.length - 1];
  if (!o) return false;
  const btn = o.querySelector('[data-close], [data-v="close"]');
  if (btn) btn.click();
  else o.click(); // pop-ups close when their backdrop is tapped
  if (o.isConnected) setTimeout(() => { if (o.isConnected && !o.querySelector('[data-close], [data-v="close"]')) o.remove(); }, 50);
  return true;
}

// Returns what it did, for tests: 'closed', 'back', 'up', or 'exit'
export function handleBack() {
  if (closeTopOverlay()) return 'closed';
  const h = location.hash || HOME;
  if (h === HOME || h === '#/' || h === '#') {
    window.Capacitor?.Plugins?.App?.minimizeApp?.();
    return 'exit';
  }
  if (depth > 0) { goingBack = true; history.back(); return 'back'; }
  // replace this screen rather than adding one, so the next back doesn't return here
  replacing = true;
  location.replace(parentOf(h));
  return 'up';
}

export function initBack() {
  window.lampBack = handleBack; // for tests
  try { window.Capacitor?.Plugins?.App?.addListener?.('backButton', () => handleBack()); } catch {}
}
