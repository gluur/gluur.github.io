import React, { useEffect, useState, useSyncExternalStore } from 'react';

export const systems = { macos: 'macOS', windows: 'Windows', linux: 'Linux' };
const KEY = 'gluur-os';
// All pills and texts of a page show the same system. The built page has Windows, until the browser says what it is.
let now = 'windows', known = false;
const listeners = new Set();
const set = (os) => { now = os; known = true; listeners.forEach((l) => l()); };

export function guess({ userAgent = '', platform = '' }) {
  const text = `${platform} ${userAgent}`;
  if (/android|iphone|ipad|ipod/i.test(text)) return null;
  return /mac/i.test(text) ? 'macos' : /win/i.test(text) ? 'windows' : /linux|x11|cros/i.test(text) ? 'linux' : null;
}
const here = () => guess({ userAgent: navigator.userAgent, platform: navigator.userAgentData?.platform ?? navigator.platform });
function stored() {
  try { const os = localStorage.getItem(KEY); return systems[os] ? os : null; } catch { return null; }
}
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };

export function useOs() {
  const os = useSyncExternalStore(subscribe, () => now, () => 'windows');
  useEffect(() => {
    if (known) return;
    set(stored() ?? here() ?? 'windows');
  }, []);
  return os;
}

export function OsPills() {
  const os = useOs();
  const choose = (id) => { try { localStorage.setItem(KEY, id); } catch { /* it still works on this page */ } set(id); };
  return (
    <fieldset className="pills">
      <legend>Your computer has</legend>
      {Object.entries(systems).map(([id, name]) => (
        <label key={id} className="pill"><input type="radio" name="os" value={id} checked={os === id} onChange={() => choose(id)} /><span>{name}</span></label>
      ))}
    </fieldset>
  );
}

// For steps that only work on this same computer: what the browser says, not what somebody chose.
export function OnThis({ is, children }) {
  const [os, setOs] = useState(null);
  useEffect(() => setOs(here()), []);
  return os === is ? children : null;
}

// `is` can name more than one, with a space between.
export const On = ({ is, children }) => <div hidden={!is.split(' ').includes(useOs())}>{children}</div>;
