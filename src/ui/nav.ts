import { useSyncExternalStore } from 'react';

/**
 * Screens are addressed by the URL hash (#run, #history; empty = home menu), so the phone's
 * back gesture/button returns to the menu.
 */
export type Route = 'home' | 'run' | 'history';

function current(): Route {
  const h = location.hash.replace('#', '');
  return h === 'run' || h === 'history' ? h : 'home';
}

export function useRoute(): Route {
  return useSyncExternalStore(
    (l) => {
      window.addEventListener('hashchange', l);
      return () => window.removeEventListener('hashchange', l);
    },
    current,
  );
}

/** True once the user navigated inside the app: the previous history entry is then ours. */
let navigatedInApp = false;

/** `replace`: swap the current screen instead of stacking it (back then skips the screen left). */
export function navigate(to: Route, { replace = false } = {}) {
  navigatedInApp = true;
  const hash = to === 'home' ? '' : to;
  if (replace) location.replace(`#${hash}`);
  else location.hash = hash;
  window.scrollTo(0, 0);
}

export function backToMenu() {
  if (navigatedInApp) history.back();
  else location.replace('#'); // opened directly on a screen (reload): don't leave the app
}
