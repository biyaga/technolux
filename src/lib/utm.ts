import type { UtmAttribution } from '../types/store';

export const UTM_STORAGE_KEY = 'technolux_attribution_v1';
export const LEGACY_UTM_STORAGE_KEY = 'texnodom_attribution_v1';

const EMPTY_ATTRIBUTION: UtmAttribution = {
  utm_source: '',
  utm_campaign: '',
  utm_term: '',
  gclid: '',
};

function sanitizeParam(value: string | null, maxLen: number): string {
  if (!value) return '';
  return value.trim().slice(0, maxLen);
}

/**
 * Extracts Google Ads & UTM attribution parameters from a URL query string.
 */
export function extractAttributionFromSearch(search: string): UtmAttribution {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  return {
    utm_source: sanitizeParam(params.get('utm_source'), 120),
    utm_campaign: sanitizeParam(params.get('utm_campaign'), 120),
    utm_term: sanitizeParam(params.get('utm_term'), 120),
    gclid: sanitizeParam(params.get('gclid'), 180),
  };
}

/**
 * Checks whether any attribution field is non-empty.
 */
export function hasAttribution(attr: UtmAttribution): boolean {
  return Boolean(attr.utm_source || attr.utm_campaign || attr.utm_term || attr.gclid);
}

/**
 * Merges incoming params onto stored attribution without overwriting
 * existing non-empty values unless the incoming campaign click sets them.
 */
export function mergeAttribution(existing: UtmAttribution, incoming: UtmAttribution): UtmAttribution {
  return {
    utm_source: incoming.utm_source || existing.utm_source || '',
    utm_campaign: incoming.utm_campaign || existing.utm_campaign || '',
    utm_term: incoming.utm_term || existing.utm_term || '',
    gclid: incoming.gclid || existing.gclid || '',
  };
}

/**
 * Silently captures UTM/gclid params into sessionStorage on arrival.
 */
export function captureAttribution(): UtmAttribution {
  if (typeof window === 'undefined') {
    return { ...EMPTY_ATTRIBUTION };
  }
  const existing = readAttribution();
  const incoming = extractAttributionFromSearch(window.location.search);
  const merged = hasAttribution(incoming) ? mergeAttribution(existing, incoming) : existing;

  try {
    if (hasAttribution(merged)) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
    }
  } catch {
    // Ignore storage quota or sandbox restrictions
  }

  return merged;
}

/**
 * Reads stored attribution params from sessionStorage.
 */
export function readAttribution(): UtmAttribution {
  if (typeof window === 'undefined') {
    return { ...EMPTY_ATTRIBUTION };
  }
  try {
    const raw =
      window.sessionStorage.getItem(UTM_STORAGE_KEY) ??
      window.sessionStorage.getItem(LEGACY_UTM_STORAGE_KEY);
    if (!raw) return { ...EMPTY_ATTRIBUTION };
    const parsed = JSON.parse(raw) as Partial<UtmAttribution>;
    return {
      utm_source: typeof parsed.utm_source === 'string' ? parsed.utm_source.slice(0, 120) : '',
      utm_campaign: typeof parsed.utm_campaign === 'string' ? parsed.utm_campaign.slice(0, 120) : '',
      utm_term: typeof parsed.utm_term === 'string' ? parsed.utm_term.slice(0, 120) : '',
      gclid: typeof parsed.gclid === 'string' ? parsed.gclid.slice(0, 180) : '',
    };
  } catch {
    return { ...EMPTY_ATTRIBUTION };
  }
}
