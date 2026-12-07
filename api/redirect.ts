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
  /(bot|crawl|spider|slurp|facebookexternalhit|meta-externalagent|twitterbot|slackbot|discordbot|discordapp\.com|whatsapp|telegrambot|linkedinbot|applebot|embedly|pinterest|vkshare|skypeuripreview|iframely|imessage|mastodon|bluesky|bsky)/i;

const DEFAULT_SHORT_REDIRECTS: Record<string, string> = {
  twitter: 'https://drunkponies.com/twitter',
  x: 'https://drunkponies.com/x',
  instagram: 'https://drunkponies.com/instagram',
  ig: 'https://drunkponies.com/ig',
  insta: 'https://drunkponies.com/insta',
  youtube: 'https://drunkponies.com/youtube',
  yt: 'https://drunkponies.com/yt',
  soundcloud: 'https://drunkponies.com/soundcloud',
  sc: 'https://drunkponies.com/sc',
  bandcamp: 'https://drunkponies.com/bandcamp',
  bc: 'https://drunkponies.com/bc',
  discord: 'https://drunkponies.com/discord',
  dc: 'https://drunkponies.com/dc',
  news: 'https://drunkponies.com/news',
  newsletter: 'https://drunkponies.com/newsletter',
  store: 'https://drunkponies.com/store',
  shop: 'https://drunkponies.com/shop',
  merch: 'https://drunkponies.com/merch',
  email: 'https://drunkponies.com/email',
  contact: 'https://drunkponies.com/contact',
  mail: 'https://drunkponies.com/mail',
};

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

function getHeaderString(
  headers: Record<string, string | string[] | undefined> | undefined,
  name: string,
): string {
  const raw = headers?.[name];
  if (Array.isArray(raw)) return raw.join(' ');
  return typeof raw === 'string' ? raw : '';
}

function buildRequestedShortUrl(request: VercelRequest, code: string): string {
  const protoHeader = getHeaderString(request.headers, 'x-forwarded-proto').split(',')[0].trim();
  const protocol = protoHeader === 'http' ? 'http' : 'https';
  const rawHost = (
    getHeaderString(request.headers, 'x-forwarded-host') ||
    getHeaderString(request.headers, 'host')
  )
    .split(',')[0]
    .trim();
  const host = rawHost || 'dponi.es';
  const isShortDomain = host.toLowerCase().includes('dponi.es');
  const encodedCode = encodeURIComponent(code);
  return isShortDomain
    ? `${protocol}://${host}/${encodedCode}`
    : `${protocol}://${host}/s/${encodedCode}`;
}

function formatUtcTimestamp(iso: string): string | null {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  });
}

function sendStatusPage(
  request: VercelRequest,
  response: VercelResponse,
  options: {
    status: number;
    badge: string;
    title: string;
    subtitle: string;
    metaTitle: string;
  },
) {
  const hostHeader = getHeaderString(request.headers, 'x-forwarded-host') || getHeaderString(request.headers, 'host');
  const isShortDomain = hostHeader.toLowerCase().includes('dponi.es');
  const homeHref = isShortDomain ? 'https://drunkponies.com/' : '/';
  const fallbackLogoHref = '/assets/images/drunk%20ponies%20spinning.gif';
  const faviconHref = isShortDomain
    ? 'https://drunkponies.com/favicons/favicon.ico'
    : '/favicons/favicon.ico';

  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Robots-Tag', 'noindex, nofollow, noimageindex');

  if (request.method === 'HEAD') {
    return response.status(options.status).send('');
  }

  const safeBadge = escapeHtml(options.badge);
  const safeTitle = escapeHtml(options.title);
  const safeSubtitle = escapeHtml(options.subtitle);
  const safeMetaTitle = escapeHtml(options.metaTitle);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeMetaTitle}</title>
  <meta name="robots" content="noindex, nofollow, noimageindex" />
  <link rel="icon" type="image/x-icon" href="${faviconHref}" />
  <script>
    (function () {
      try {
        var stored = localStorage.getItem('drunkponies-theme');
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (stored === 'dark' || (!stored && prefersDark)) {
          document.documentElement.classList.add('dark');
        }
      } catch (e) {}
    })();
  </script>
  <style>
    :root {
      --bg: #ffffff;
      --fg: #000000;
      --muted: #525252;
      --border-soft: rgba(0, 0, 0, 0.2);
      --grain-opacity: 0.14;
      --grain-blend: multiply;
    }
    html.dark {
      --bg: #000000;
      --fg: #ffffff;
      --muted: #a3a3a3;
      --border-soft: rgba(255, 255, 255, 0.28);
      --grain-opacity: 0.07;
      --grain-blend: screen;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      min-height: 100%;
      background-color: var(--bg);
      color: var(--fg);
      font-family: Arial, sans-serif;
      text-transform: lowercase;
      transition: background-color 0.25s ease, color 0.25s ease;
    }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      text-align: center;
      overflow-x: hidden;
      position: relative;
    }
    ::selection {
      background: var(--fg);
      color: var(--bg);
    }
    .grain {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 50;
      opacity: var(--grain-opacity);
      mix-blend-mode: var(--grain-blend);
    }
    .theme-btn {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 40;
      border: 1px solid var(--fg);
      background: var(--bg);
      color: var(--fg);
      padding: 0.35rem 0.65rem;
      font-family: inherit;
      font-size: 0.75rem;
      text-transform: lowercase;
      cursor: pointer;
      box-shadow: 2px 2px 0 0 var(--fg);
      transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
    }
    .theme-btn:hover {
      background: var(--fg);
      color: var(--bg);
    }
    .theme-btn:active {
      transform: translate(1px, 1px);
      box-shadow: none;
    }
    main {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 36rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1.75rem;
    }
    .home-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--fg);
      background: var(--bg);
      color: var(--fg);
      padding: 0.55rem 1.1rem;
      font-size: 0.8125rem;
      text-decoration: none;
      box-shadow: 2.5px 2.5px 0 0 var(--fg);
      transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease;
    }
    .home-btn:hover {
      background: var(--fg);
      color: var(--bg);
    }
    .home-btn:active {
      transform: translate(1px, 1px);
      box-shadow: none;
    }
    .logo-wrap {
      width: 48vw;
      height: 48vw;
      max-width: 220px;
      max-height: 220px;
      border-radius: 9999px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
      flex-shrink: 0;
    }
    .logo-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      -webkit-user-select: none;
      -moz-user-select: none;
      user-select: none;
      -webkit-user-drag: none;
      -webkit-touch-callout: none;
      pointer-events: none;
    }
    .status-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.65rem;
    }
    .badge {
      display: inline-block;
      border: 1px solid var(--fg);
      background: var(--fg);
      color: var(--bg);
      padding: 0.15rem 0.55rem;
      font-size: 0.6875rem;
      letter-spacing: 0.04em;
    }
    h1 {
      font-size: 1.75rem;
      font-weight: 400;
      letter-spacing: -0.02em;
      line-height: 1.15;
    }
    @media (min-width: 640px) {
      h1 {
        font-size: 2.25rem;
      }
    }
    .subtitle {
      font-size: 0.8125rem;
      line-height: 1.6;
      color: var(--muted);
      max-width: 28rem;
    }
    .meta-footer {
      margin-top: 0.5rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-soft);
      width: 100%;
      max-width: 22rem;
      font-size: 0.75rem;
      color: var(--muted);
    }
    .meta-footer a {
      color: var(--fg);
      text-underline-offset: 4px;
    }
    .meta-footer a:hover {
      opacity: 0.55;
    }
  </style>
</head>
<body>
  <div class="grain" aria-hidden="true">
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <filter id="noiseFilterRedirect">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noiseFilterRedirect)" />
    </svg>
  </div>

  <button type="button" id="theme-toggle" class="theme-btn" aria-label="toggle theme">dark</button>

  <main>
    <a href="${homeHref}" class="home-btn">&larr; back to home</a>

    <div class="logo-wrap">
      <img
        id="dp-spinning-logo"
        src="https://cdn.drunkponies.com/spinning.gif"
        data-fallback="${fallbackLogoHref}"
        alt="drunk ponies"
        width="220"
        height="220"
        loading="eager"
        decoding="async"
        draggable="false"
      />
    </div>

    <div class="status-block">
      <span class="badge">${safeBadge}</span>
      <h1>${safeTitle}</h1>
      <p class="subtitle">${safeSubtitle}</p>
    </div>

    <div class="meta-footer">
      need help? <a href="mailto:contact@drunkponies.com">contact@drunkponies.com</a>
    </div>
  </main>

  <script>
    (function () {
      var btn = document.getElementById('theme-toggle');
      function syncLabel() {
        if (!btn) return;
        var isDark = document.documentElement.classList.contains('dark');
        btn.textContent = isDark ? 'light' : 'dark';
      }
      syncLabel();
      if (btn) {
        btn.addEventListener('click', function () {
          var isDark = document.documentElement.classList.toggle('dark');
          try { localStorage.setItem('drunkponies-theme', isDark ? 'dark' : 'light'); } catch (e) {}
          syncLabel();
        });
      }
      var img = document.getElementById('dp-spinning-logo');
      if (img) {
        img.addEventListener('error', function () {
          var fb = img.getAttribute('data-fallback');
          if (fb && img.src !== fb) img.src = fb;
        }, { once: true });
      }
      var logoWrap = document.querySelector('.logo-wrap');
      if (logoWrap) {
        logoWrap.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        logoWrap.addEventListener('dragstart', function (e) { e.preventDefault(); });
      }
      document.addEventListener('dragstart', function (e) {
        if (e.target && e.target.nodeName === 'IMG') e.preventDefault();
      });
      document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key && e.key.toLowerCase() === 's') e.preventDefault();
      });
    })();
  </script>
</body>
</html>`;

  return response.status(options.status).send(html);
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return response.status(405).send('method not allowed');
  }

  const code = String(request.query.code ?? '');
  const defaultRedirectUrl = DEFAULT_SHORT_REDIRECTS[code.toLowerCase()];
  const isValidDbCode = /^[a-zA-Z0-9_-]{3,40}$/.test(code);

  if (!isValidDbCode && !defaultRedirectUrl) {
    return sendStatusPage(request, response, {
      status: 404,
      badge: '404',
      title: 'short link not found',
      subtitle: 'this short link does not exist or may have been removed.',
      metaTitle: 'short link not found | drunk ponies',
    });
  }

  if (!isValidDbCode && defaultRedirectUrl) {
    response.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600');
    return response.redirect(302, defaultRedirectUrl);
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const legacyServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const apiKey = secretKey || legacyServiceRoleKey;
  if (!supabaseUrl || !apiKey) {
    if (defaultRedirectUrl) {
      response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
      return response.redirect(302, defaultRedirectUrl);
    }
    return sendStatusPage(request, response, {
      status: 503,
      badge: '503',
      title: 'short links unavailable',
      subtitle: 'short links are not configured on this environment yet.',
      metaTitle: 'short links unavailable | drunk ponies',
    });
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
    if (!result.ok) {
      if (defaultRedirectUrl) {
        response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
        return response.redirect(302, defaultRedirectUrl);
      }
      return sendStatusPage(request, response, {
        status: 502,
        badge: '502',
        title: 'could not look up short link',
        subtitle: 'something went wrong while looking up this link. please try again shortly.',
        metaTitle: 'link lookup error | drunk ponies',
      });
    }

    const rows = (await result.json()) as ShortLinkRow[];
    const link = rows[0];
    if (!link?.destination) {
      if (defaultRedirectUrl) {
        response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
        return response.redirect(302, defaultRedirectUrl);
      }
      return sendStatusPage(request, response, {
        status: 404,
        badge: '404',
        title: 'short link not found',
        subtitle: 'this short link does not exist or may have been removed.',
        metaTitle: 'short link not found | drunk ponies',
      });
    }

    if (link.is_active === false) {
      return sendStatusPage(request, response, {
        status: 404,
        badge: 'paused',
        title: 'short link is paused',
        subtitle: 'this short link has been temporarily paused and is currently unavailable.',
        metaTitle: 'short link paused | drunk ponies',
      });
    }

    if (link.expires_at) {
      const expiresAtMs = Date.parse(link.expires_at);
      if (!Number.isNaN(expiresAtMs) && expiresAtMs <= Date.now()) {
        const formattedExpiry = formatUtcTimestamp(link.expires_at);
        return sendStatusPage(request, response, {
          status: 410,
          badge: '410 · expired',
          title: 'link has expired',
          subtitle: formattedExpiry
            ? `this short link expired on ${formattedExpiry} and is no longer active.`
            : 'this short link has expired and is no longer active.',
          metaTitle: 'link expired | drunk ponies',
        });
      }
    }

    const safeUrl = validateHttpUrl(link.destination);
    if (!safeUrl) {
      return sendStatusPage(request, response, {
        status: 404,
        badge: '404',
        title: 'short link not found',
        subtitle: 'this short link does not exist or may have been removed.',
        metaTitle: 'short link not found | drunk ponies',
      });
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

    const userAgent = getHeaderString(request.headers, 'user-agent');

    response.setHeader('Vary', 'User-Agent');
    response.setHeader('Cache-Control', 'private, no-store, max-age=0');
    response.setHeader('CDN-Cache-Control', 'no-store');
    response.setHeader('Vercel-CDN-Cache-Control', 'no-store');

    if (hasCustomMeta && CRAWLER_UA_PATTERN.test(userAgent)) {
      const escapedTitle = escapeHtml(metaTitle || 'drunk ponies');
      const escapedDescription = escapeHtml(metaDescription);
      const escapedImage = metaImageUrl ? escapeHtml(metaImageUrl.toString()) : '';
      const escapedShortUrl = escapeHtml(buildRequestedShortUrl(request, code));
      const escapedDestinationUrl = escapeHtml(finalUrl);

      response.setHeader('Content-Type', 'text/html; charset=utf-8');

      if (request.method === 'HEAD') {
        return response.status(200).send('');
      }

      const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapedTitle}</title>
  <link rel="canonical" href="${escapedShortUrl}" />
  <meta name="theme-color" content="#000000" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="drunk ponies" />
  <meta property="og:url" content="${escapedShortUrl}" />
  <meta property="og:title" content="${escapedTitle}" />
  ${escapedDescription ? `<meta name="description" content="${escapedDescription}" />\n  <meta property="og:description" content="${escapedDescription}" />` : ''}
  ${escapedImage ? `<meta property="og:image" content="${escapedImage}" />\n  <meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:image" content="${escapedImage}" />` : '<meta name="twitter:card" content="summary" />'}
  <meta name="twitter:title" content="${escapedTitle}" />
  ${escapedDescription ? `<meta name="twitter:description" content="${escapedDescription}" />` : ''}
</head>
<body>
  <p>Redirecting to <a href="${escapedDestinationUrl}">${escapedDestinationUrl}</a></p>
</body>
</html>`;

      return response.status(200).send(html);
    }

    const statusCode =
      link.redirect_type === 301 || link.redirect_type === 307 || link.redirect_type === 308
        ? link.redirect_type
        : 302;

    return response.redirect(statusCode, finalUrl);
  } catch {
    if (defaultRedirectUrl) {
      response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
      return response.redirect(302, defaultRedirectUrl);
    }
    return sendStatusPage(request, response, {
      status: 502,
      badge: '502',
      title: 'could not look up short link',
      subtitle: 'something went wrong while looking up this link. please try again shortly.',
      metaTitle: 'link lookup error | drunk ponies',
    });
  }
}
