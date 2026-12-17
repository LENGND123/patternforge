export type FunnelEventName =
  | 'app_loaded'
  | 'tab_viewed'
  | 'pattern_selected'
  | 'track_selected'
  | 'pattern_quiz_shown'
  | 'pattern_quiz_answered'
  | 'pattern_quiz_skipped'
  | 'editor_opened'
  | 'code_run'
  | 'code_submit'
  | 'hint_revealed'
  | 'tutor_asked'
  | 'language_switched'
  | 'explanation_lang_toggled'
  | 'auth_opened'
  | 'share_clicked';

export type AnalyticsProps = Record<string, string | number | boolean | undefined>;

const FUNNEL_STORAGE_KEY = 'patternforge_funnel_v1';

interface PostHogConfig {
  key: string;
  host: string;
}

function getPostHogConfig(): PostHogConfig | null {
  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const key = metaEnv?.VITE_POSTHOG_KEY?.trim();
  if (!key) return null;
  const host = (metaEnv?.VITE_POSTHOG_HOST?.trim() || 'https://us.i.posthog.com').replace(/\/+$/, '');
  return { key, host };
}

function getPlausibleDomain(): string | null {
  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  return metaEnv?.VITE_PLAUSIBLE_DOMAIN?.trim() || null;
}

function getOrCreateDistinctId(): string {
  if (typeof window === 'undefined') return 'server';
  const key = 'patternforge_anon_id';
  try {
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `pf_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(key, generated);
    return generated;
  } catch {
    return 'anon';
  }
}

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: AnalyticsProps }) => void;
  }
}

let initialized = false;

export function getAnalyticsProviders(): { posthog: boolean; plausible: boolean } {
  return {
    posthog: Boolean(getPostHogConfig()),
    plausible: Boolean(getPlausibleDomain()),
  };
}

/** Injects Plausible script if VITE_PLAUSIBLE_DOMAIN is configured and fires initial app_loaded. */
export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const domain = getPlausibleDomain();
  if (domain && typeof document !== 'undefined') {
    const existing = document.querySelector('script[data-pf-plausible="true"]');
    if (!existing) {
      const script = document.createElement('script');
      script.defer = true;
      script.setAttribute('data-domain', domain);
      script.setAttribute('data-pf-plausible', 'true');
      script.src = 'https://plausible.io/js/script.tagged-events.js';
      document.head.appendChild(script);
    }
  }

  trackEvent('app_loaded', {
    referrer: typeof document !== 'undefined' && document.referrer ? document.referrer : 'direct',
  });
}

function recordLocalFunnelCount(name: FunnelEventName): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(FUNNEL_STORAGE_KEY);
    const counts = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    counts[name] = (counts[name] ?? 0) + 1;
    window.localStorage.setItem(FUNNEL_STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // ignore storage quota errors
  }
}

export function getLocalFunnelCounts(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(FUNNEL_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function trackEvent(name: FunnelEventName, props: AnalyticsProps = {}): void {
  recordLocalFunnelCount(name);

  if (typeof window === 'undefined') return;

  // Plausible custom event
  if (typeof window.plausible === 'function') {
    try {
      window.plausible(name, { props });
    } catch {
      // non-fatal
    }
  }

  // PostHog lightweight HTTP capture (zero third-party bundle overhead)
  const posthog = getPostHogConfig();
  if (posthog && typeof fetch === 'function') {
    const payload = JSON.stringify({
      api_key: posthog.key,
      event: name,
      distinct_id: getOrCreateDistinctId(),
      properties: {
        ...props,
        $current_url: window.location.href,
        $pathname: window.location.pathname,
      },
      timestamp: new Date().toISOString(),
    });
    try {
      void fetch(`${posthog.host}/capture/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      });
    } catch {
      // non-fatal
    }
  }
}
