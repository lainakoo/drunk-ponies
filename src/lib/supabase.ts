import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  || import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabasePublishableKey
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;

export const SHORT_DOMAIN = (import.meta.env.VITE_SHORT_DOMAIN || 'dponi.es')
  .trim()
  .replace(/^https?:\/\//i, '')
  .replace(/\/+$/, '');

export const TURNSTILE_SITE_KEY = (
  import.meta.env.VITE_TURNSTILE_SITE_KEY ||
  import.meta.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY ||
  ''
).trim();

export function formatAuthErrorMessage(message: string, hasTurnstileKey: boolean): string {
  if (!hasTurnstileKey && /captcha|turnstile/i.test(message)) {
    return `${message} — cloudflare verification is enabled on supabase; add VITE_TURNSTILE_SITE_KEY to your environment variables and redeploy.`;
  }
  return message;
}

export interface DefaultBrandShortLink {
  code: string;
  label: string;
  destination: string;
}

export const DEFAULT_BRAND_SHORT_LINKS: DefaultBrandShortLink[] = [
  { code: 'twitter', label: 'twitter', destination: 'https://drunkponies.com/twitter' },
  { code: 'x', label: 'x (twitter)', destination: 'https://drunkponies.com/x' },
  { code: 'instagram', label: 'instagram', destination: 'https://drunkponies.com/instagram' },
  { code: 'ig', label: 'ig (instagram)', destination: 'https://drunkponies.com/ig' },
  { code: 'insta', label: 'insta (instagram)', destination: 'https://drunkponies.com/insta' },
  { code: 'youtube', label: 'youtube', destination: 'https://drunkponies.com/youtube' },
  { code: 'yt', label: 'yt (youtube)', destination: 'https://drunkponies.com/yt' },
  { code: 'soundcloud', label: 'soundcloud', destination: 'https://drunkponies.com/soundcloud' },
  { code: 'sc', label: 'sc (soundcloud)', destination: 'https://drunkponies.com/sc' },
  { code: 'bandcamp', label: 'bandcamp', destination: 'https://drunkponies.com/bandcamp' },
  { code: 'bc', label: 'bc (bandcamp)', destination: 'https://drunkponies.com/bc' },
  { code: 'discord', label: 'discord', destination: 'https://drunkponies.com/discord' },
  { code: 'dc', label: 'dc (discord)', destination: 'https://drunkponies.com/dc' },
  { code: 'news', label: 'news', destination: 'https://drunkponies.com/news' },
  { code: 'newsletter', label: 'newsletter', destination: 'https://drunkponies.com/newsletter' },
  { code: 'store', label: 'store', destination: 'https://drunkponies.com/store' },
  { code: 'shop', label: 'shop', destination: 'https://drunkponies.com/shop' },
  { code: 'merch', label: 'merch', destination: 'https://drunkponies.com/merch' },
  { code: 'email', label: 'email', destination: 'https://drunkponies.com/email' },
  { code: 'contact', label: 'contact', destination: 'https://drunkponies.com/contact' },
  { code: 'mail', label: 'mail', destination: 'https://drunkponies.com/mail' },
];

export type RedirectType = 301 | 302 | 307 | 308;

export type CustomParamEntry = {
  key: string;
  value: string;
};

export type ShortLink = {
  code: string;
  destination: string;
  created_at: string;
  updated_at?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  meta_image?: string | null;
  fallback_meta_title?: string | null;
  fallback_meta_description?: string | null;
  fallback_meta_image?: string | null;
  meta_fetched_at?: string | null;
  notes?: string | null;
  tags?: string[] | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  custom_params?: Record<string, string> | null;
  forward_params?: boolean | null;
  redirect_type?: RedirectType | null;
  is_active?: boolean | null;
  expires_at?: string | null;
};

export const SHORT_LINK_FULL_SELECT =
  'code,destination,created_at,updated_at,meta_title,meta_description,meta_image,fallback_meta_title,fallback_meta_description,fallback_meta_image,meta_fetched_at,notes,tags,utm_source,utm_medium,utm_campaign,utm_term,utm_content,custom_params,forward_params,redirect_type,is_active,expires_at';

export const SHORT_LINK_BASIC_SELECT = 'code,destination,created_at';

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function buildResolvedDestination(
  destination: string,
  options?: {
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    utm_term?: string | null;
    utm_content?: string | null;
    custom_params?: Record<string, string> | null;
  },
): string {
  try {
    const parsed = new URL(destination.trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) return destination;

    const utmPairs: Array<[string, string | null | undefined]> = [
      ['utm_source', options?.utm_source],
      ['utm_medium', options?.utm_medium],
      ['utm_campaign', options?.utm_campaign],
      ['utm_term', options?.utm_term],
      ['utm_content', options?.utm_content],
    ];

    for (const [key, value] of utmPairs) {
      const trimmed = value?.trim();
      if (trimmed) parsed.searchParams.set(key, trimmed);
    }

    if (options?.custom_params && typeof options.custom_params === 'object') {
      for (const [rawKey, rawValue] of Object.entries(options.custom_params)) {
        const key = rawKey.trim();
        if (!key) continue;
        parsed.searchParams.set(key, String(rawValue ?? ''));
      }
    }

    return parsed.toString();
  } catch {
    return destination;
  }
}
