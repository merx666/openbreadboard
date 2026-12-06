/**
 * Lightweight, privacy-safe first-party analytics helper for OpenBreadboard (Umami).
 * Proxied via first-party /t/* routes with zero third-party cookies or PII.
 */

export const OPENBREADBOARD_UMAMI_WEBSITE_ID = '629e3e97-2339-484b-85e5-0501a4daa85a';

export type AnalyticsValue = string | number | boolean;
export type AnalyticsPayload = Record<string, AnalyticsValue>;

interface UmamiApi {
  track: (eventName: string, data?: AnalyticsPayload) => void;
}

declare global {
  interface Window {
    umami?: UmamiApi;
  }
}

const pendingEvents: Array<{ name: string; data?: AnalyticsPayload }> = [];
const sessionSent = new Set<string>();
const boundElements = new WeakSet<Element>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let flushAttempts = 0;
let umamiBooted = false;

export function ensureUmamiLoaded(): void {
  if (umamiBooted || typeof window === 'undefined' || typeof document === 'undefined') return;
  const host = window.location.hostname;
  if (!host || host === 'localhost' || host === '127.0.0.1' || host === '::1') return;
  if (document.querySelector('script[data-website-id]')) {
    umamiBooted = true;
    return;
  }
  umamiBooted = true;
  const script = document.createElement('script');
  script.defer = true;
  script.src = '/t/script.js';
  script.dataset.websiteId = OPENBREADBOARD_UMAMI_WEBSITE_ID;
  document.head.appendChild(script);
}

function flushPending(): void {
  flushTimer = null;
  if (typeof window === 'undefined') return;
  const tracker = window.umami?.track;
  if (typeof tracker === 'function') {
    while (pendingEvents.length > 0) {
      const next = pendingEvents.shift();
      if (!next) break;
      try {
        tracker(next.name, next.data);
      } catch {
        // Ignore analytics runtime failures so product behavior is never affected
      }
    }
    flushAttempts = 0;
    return;
  }
  if (flushAttempts >= 25 || pendingEvents.length === 0) {
    pendingEvents.length = 0;
    flushAttempts = 0;
    return;
  }
  flushAttempts++;
  flushTimer = setTimeout(flushPending, 200);
}

export function trackEvent(name: string, data?: AnalyticsPayload): void {
  if (typeof window === 'undefined') return;
  ensureUmamiLoaded();
  try {
    const tracker = window.umami?.track;
    if (typeof tracker === 'function') {
      tracker(name, data);
      return;
    }
    if (pendingEvents.length < 20) {
      pendingEvents.push({ name, data });
    }
    if (flushTimer === null) {
      flushTimer = setTimeout(flushPending, 150);
    }
  } catch {
    // Analytics must never break user interaction
  }
}

export function trackOncePerSession(sessionKey: string, name: string, data?: AnalyticsPayload): void {
  if (typeof window === 'undefined') return;
  const fullKey = `ob_evt_${sessionKey}`;
  if (sessionSent.has(fullKey)) return;
  try {
    if (window.sessionStorage.getItem(fullKey) === '1') {
      sessionSent.add(fullKey);
      return;
    }
    window.sessionStorage.setItem(fullKey, '1');
  } catch {
    // Fall back to in-memory set when storage is unavailable
  }
  sessionSent.add(fullKey);
  trackEvent(name, data);
}

export function bindDeclarativeAnalytics(root: ParentNode = document): void {
  ensureUmamiLoaded();
  if (typeof document === 'undefined') return;
  for (const el of root.querySelectorAll<HTMLElement>('[data-analytics]')) {
    if (boundElements.has(el)) continue;
    boundElements.add(el);
    el.addEventListener('click', () => {
      const kind = el.dataset.analytics;
      const placement = el.dataset.placement ?? 'page';
      if (kind === 'github-star') {
        trackEvent('github_star_click', { placement });
      } else if (kind === 'github-repo') {
        trackEvent('outbound_github_click', { placement });
      } else if (kind === 'docs-read') {
        trackEvent('documentation_read', { doc_section: placement });
      }
    });
  }
}
