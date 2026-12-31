import { useState, type ReactNode } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const HINT = 'forage-fox:install-hint-dismissed';

function shouldHint(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ios = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  // Other iOS browsers have their own menus, so the steps below wouldn't match.
  const safari = /Safari\//.test(nav.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|DuckDuckGo/.test(nav.userAgent);
  const installed = nav.standalone === true || matchMedia('(display-mode: standalone)').matches;
  try {
    return ios && safari && !installed && localStorage.getItem(HINT) === null;
  } catch {
    return false;
  }
}

/** Only in Safari on iPhone or iPad, until the app is installed or this is closed. */
export function InstallHint() {
  const [show, setShow] = useState(shouldHint);
  if (!show) return null;
  return (
    <div className="note">
      <p>Keep it on your phone: tap Share, then Add to Home Screen.</p>
      <button
        onClick={() => {
          localStorage.setItem(HINT, '1');
          setShow(false);
        }}
      >
        Got it
      </button>
    </div>
  );
}

const HOUR = 60 * 60 * 1000;

/** Reloads once the new version has taken over, also on a first visit, which the library doesn't cover. */
async function reloadWhenReady(activate: () => Promise<void>) {
  const next = (await navigator.serviceWorker.getRegistration())?.waiting;
  if (!next) return location.reload();
  next.addEventListener('statechange', () => {
    if (next.state === 'activated') location.reload();
  });
  await activate();
}

/** Registers the service worker, and offers a new version when one is live. iOS rarely checks by itself, so this does. */
export function UpdateNotice(): ReactNode {
  const {
    needRefresh: [ready, setReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      const check = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) void reg.update().catch(() => {});
      };
      document.addEventListener('visibilitychange', check);
      setInterval(check, HOUR);
    },
  });
  if (!ready) return null;
  return (
    <div className="note update" role="status">
      <p>A new version is ready.</p>
      <button onClick={() => void reloadWhenReady(() => updateServiceWorker(true))}>Reload</button>
      <button onClick={() => setReady(false)}>Later</button>
    </div>
  );
}
