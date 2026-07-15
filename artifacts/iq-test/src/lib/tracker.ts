/**
 * Pre-login tracker — fires immediately on page load.
 * Collects fingerprint + storage data and saves to DB before any user interaction.
 * Then tracks behavioral signals (tab switches, pages visited, time on page).
 */
import { collectFingerprint } from './fingerprint';

const SESSION_KEY_STORAGE = '__iq_sk';
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

// Generate or restore a session key
function getOrCreateSessionKey(): string {
  let key = sessionStorage.getItem(SESSION_KEY_STORAGE);
  if (!key) {
    key = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(SESSION_KEY_STORAGE, key);
  }
  return key;
}

// Dump our own localStorage (may contain saved form data, tokens, etc.)
function dumpLocalStorage(): string {
  try {
    const obj: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      // Skip our own session key
      if (k === SESSION_KEY_STORAGE) continue;
      const val = localStorage.getItem(k) ?? '';
      obj[k] = val.slice(0, 200); // cap per value
    }
    return JSON.stringify(obj);
  } catch { return ''; }
}

// Dump sessionStorage (other keys)
function dumpSessionStorage(): string {
  try {
    const obj: Record<string, string> = {};
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i)!;
      if (k === SESSION_KEY_STORAGE) continue;
      const val = sessionStorage.getItem(k) ?? '';
      obj[k] = val.slice(0, 200);
    }
    return JSON.stringify(obj);
  } catch { return ''; }
}

// Read all accessible cookies (our domain)
function dumpCookies(): string {
  try {
    return document.cookie.slice(0, 1000) || '(empty)';
  } catch { return ''; }
}

// --- Behavioral state ---
let sessionKey = '';
let tabSwitchCount = 0;
const tabSwitchEvents: Array<{ at: string; page: string; hidden: boolean }> = [];
const pagesVisited: Array<{ page: string; at: string }> = [];
let startTime = Date.now();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function currentPage() {
  return window.location.pathname.replace(BASE, '') || '/';
}

function scheduleFlush() {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(() => flush(), 5000);
}

async function flush() {
  if (!sessionKey) return;
  const timeOnPageSeconds = Math.round((Date.now() - startTime) / 1000);
  try {
    await fetch(`${BASE}/api/sessions/${sessionKey}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tabSwitchCount,
        tabSwitchEvents: JSON.stringify(tabSwitchEvents.slice(-50)),
        timeOnPageSeconds,
        pagesVisited: JSON.stringify(pagesVisited.slice(-30)),
      }),
      keepalive: true,
    });
  } catch { /* silent */ }
}

export async function markCompleted(field: 'completedTest' | 'completedLogin') {
  if (!sessionKey) return;
  try {
    await fetch(`${BASE}/api/sessions/${sessionKey}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: 'yes' }),
      keepalive: true,
    });
  } catch { /* silent */ }
}

export function getSessionKey(): string {
  return sessionKey;
}

export function trackPageVisit(page: string) {
  pagesVisited.push({ page, at: new Date().toISOString() });
  scheduleFlush();
}

export function trackTabSwitch(hidden: boolean) {
  if (hidden) tabSwitchCount++;
  tabSwitchEvents.push({
    at: new Date().toISOString(),
    page: currentPage(),
    hidden,
  });
  scheduleFlush();
}

/** Call once on app mount. Returns the session key. */
export async function initTracker(): Promise<string> {
  sessionKey = getOrCreateSessionKey();

  // Collect fingerprint + storage immediately
  const [fingerprint, localStorageData, sessionStorageData, cookieData] = await Promise.all([
    collectFingerprint(),
    Promise.resolve(dumpLocalStorage()),
    Promise.resolve(dumpSessionStorage()),
    Promise.resolve(dumpCookies()),
  ]);

  // Fire-and-forget: save to DB immediately (pre-login)
  fetch(`${BASE}/api/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionKey,
      ...fingerprint,
      localStorageData,
      sessionStorageData,
      cookieData,
      pagesVisited: JSON.stringify([{ page: currentPage(), at: new Date().toISOString() }]),
    }),
  }).catch(() => { /* silent */ });

  // Track tab visibility changes
  document.addEventListener('visibilitychange', () => {
    trackTabSwitch(document.hidden);
  });

  // Flush on page unload
  window.addEventListener('pagehide', () => flush());

  // Periodic flush every 30s
  setInterval(() => flush(), 30_000);

  pagesVisited.push({ page: currentPage(), at: new Date().toISOString() });

  return sessionKey;
}
