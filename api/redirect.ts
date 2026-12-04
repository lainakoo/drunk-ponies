type VercelRequest = {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
};

type VercelResponse = {
  status(code: number): VercelResponse;
  send(body: string): VercelResponse;
  setHeader(name: string, value: string): void;
  redirect(code: number, destination: string): VercelResponse;
};

type ShortLinkRow = {
  destination: string;
  meta_title?: string | null;
  meta_description?: string | null;
  meta_image?: string | null;
  fallback_meta_title?: string | null;
  fallback_meta_description?: string | null;
  fallback_meta_image?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  custom_params?: Record<string, unknown> | null;
  forward_params?: boolean | null;
  redirect_type?: number | null;
  is_active?: boolean | null;
  expires_at?: string | null;
};

const FULL_SELECT =
  'destination,meta_title,meta_description,meta_image,fallback_meta_title,fallback_meta_description,fallback_meta_image,utm_source,utm_medium,utm_campaign,utm_term,utm_content,custom_params,forward_params,redirect_type,is_active,expires_at';

const CRAWLER_UA_PATTERN =
  /(bot|crawl|spider|slurp|facebookexternalhit|twitterbot|slackbot|discordbot|whatsapp|telegrambot|linkedinbot|applebot|embedly|pinterest|vkshare|skypeuripreview|iframely|imessage)/i;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function validateHttpUrl(raw: string | null | undefined): URL | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed : null;
  } catch {
    return null;
  }
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return response.status(405).send('method not allowed');
  }

  const code = String(request.query.code ?? '');
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(code)) {
    return response.status(404).send('short link not found');
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const legacyServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const apiKey = secretKey || legacyServiceRoleKey;
  if (!supabaseUrl || !apiKey) {
    return response.status(503).send('short links are not configured');
  }

  try {
    const headers: Record<string, string> = { apikey: apiKey };
    if (!secretKey && legacyServiceRoleKey) {
      headers.Authorization = `Bearer ${legacyServiceRoleKey}`;
    }

    const buildQuery = (selectFields: string) => {
      const query = new URL('/rest/v1/short_links', supabaseUrl);
      query.searchParams.set('select', selectFields);
      query.searchParams.set('code', `eq.${code}`);
      query.searchParams.set('limit', '1');
      return query;
    };

    let result = await fetch(buildQuery(FULL_SELECT), { headers });
    if (result.status === 400) {
      result = await fetch(buildQuery('destination'), { headers });
    }
    if (!result.ok) return response.status(502).send('could not look up short link');

    const rows = (await result.json()) as ShortLinkRow[];
    const link = rows[0];
    if (!link?.destination) return response.status(404).send('short link not found');

    if (link.is_active === false) {
      response.setHeader('Cache-Control', 'no-store');
      return response.status(404).send('short link is paused');
    }

    if (link.expires_at) {
      const expiresAtMs = Date.parse(link.expires_at);
      if (!Number.isNaN(expiresAtMs) && expiresAtMs <= Date.now()) {
        response.setHeader('Cache-Control', 'no-store');
        return response.status(410).send('short link has expired');
      }
    }

    const safeUrl = validateHttpUrl(link.destination);
    if (!safeUrl) {
      return response.status(404).send('short link not found');
    }

    const utmFields: Array<[string, string | null | undefined]> = [
      ['utm_source', link.utm_source],
      ['utm_medium', link.utm_medium],
      ['utm_campaign', link.utm_campaign],
      ['utm_term', link.utm_term],
      ['utm_content', link.utm_content],
    ];
    for (const [key, value] of utmFields) {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      if (trimmed) safeUrl.searchParams.set(key, trimmed);
    }

    if (link.custom_params && typeof link.custom_params === 'object' && !Array.isArray(link.custom_params)) {
      for (const [rawKey, rawValue] of Object.entries(link.custom_params)) {
        const key = rawKey.trim();
        if (!key) continue;
        if (typeof rawValue === 'string' || typeof rawValue === 'number' || typeof rawValue === 'boolean') {
          safeUrl.searchParams.set(key, String(rawValue));
        }
      }
    }

    if (link.forward_params !== false) {
      for (const [key, rawValue] of Object.entries(request.query)) {
        if (key === 'code' || rawValue === undefined) continue;
        if (Array.isArray(rawValue)) {
          const first = rawValue[0];
          if (typeof first === 'string') safeUrl.searchParams.set(key, first);
        } else if (typeof rawValue === 'string') {
          safeUrl.searchParams.set(key, rawValue);
        }
      }
    }

    const finalUrl = safeUrl.toString();
    const metaTitle =
      (typeof link.meta_title === 'string' && link.meta_title.trim()) ||
      (typeof link.fallback_meta_title === 'string' && link.fallback_meta_title.trim()) ||
      '';
    const metaDescription =
      (typeof link.meta_description === 'string' && link.meta_description.trim()) ||
      (typeof link.fallback_meta_description === 'string' && link.fallback_meta_description.trim()) ||
      '';
    const metaImageUrl =
      validateHttpUrl(link.meta_image) ?? validateHttpUrl(link.fallback_meta_image);
    const hasCustomMeta = Boolean(metaTitle || metaDescription || metaImageUrl);

    const rawUserAgent = request.headers?.['user-agent'];
    const userAgent = Array.isArray(rawUserAgent) ? rawUserAgent.join(' ') : String(rawUserAgent ?? '');

    if (hasCustomMeta) {
      response.setHeader('Vary', 'User-Agent');
    }

    if (hasCustomMeta && CRAWLER_UA_PATTERN.test(userAgent)) {
      const escapedTitle = escapeHtml(metaTitle || 'drunk ponies');
      const escapedDescription = escapeHtml(metaDescription);
      const escapedImage = metaImageUrl ? escapeHtml(metaImageUrl.toString()) : '';
      const escapedUrl = escapeHtml(finalUrl);
      const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapedTitle}</title>
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapedTitle}" />
  ${escapedDescription ? `<meta name="description" content="${escapedDescription}" />\n  <meta property="og:description" content="${escapedDescription}" />` : ''}
  ${escapedImage ? `<meta property="og:image" content="${escapedImage}" />\n  <meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:image" content="${escapedImage}" />` : '<meta name="twitter:card" content="summary" />'}
  <meta name="twitter:title" content="${escapedTitle}" />
  ${escapedDescription ? `<meta name="twitter:description" content="${escapedDescription}" />` : ''}
  <meta property="og:url" content="${escapedUrl}" />
  <meta http-equiv="refresh" content="0;url=${escapedUrl}" />
</head>
<body>
  <p>Redirecting to <a href="${escapedUrl}">${escapedUrl}</a></p>
</body>
</html>`;

      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.setHeader('Cache-Control', link.expires_at ? 'no-store' : 'public, max-age=60, s-maxage=300');
      return response.status(200).send(html);
    }

    const statusCode =
      link.redirect_type === 301 || link.redirect_type === 307 || link.redirect_type === 308
        ? link.redirect_type
        : 302;

    response.setHeader(
      'Cache-Control',
      link.expires_at ? 'no-store' : 'public, max-age=60, s-maxage=300',
    );

    return response.redirect(statusCode, finalUrl);
  } catch {
    return response.status(502).send('could not look up short link');
  }
}
