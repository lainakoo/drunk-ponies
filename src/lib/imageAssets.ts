export const CDN_ORIGIN = 'https://cdn.drunkponies.com';
export const SPINNING_LOGO_URL = `${CDN_ORIGIN}/spinning.gif`;
export const BRAND_LOGO_URL = `${CDN_ORIGIN}/logo.png`;

// Local website-server fallback assets served from /public/assets/images/
export const SPINNING_LOGO_FALLBACK_URL = '/assets/images/drunk%20ponies%20spinning.gif';
export const BRAND_LOGO_FALLBACK_URL = '/assets/images/logo.png';

// ~60 second connection timeout before falling back when the remote image server is unreachable
export const IMAGE_LOAD_TIMEOUT_MS = 60_000;

export const SPINNING_LOGO_DIMENSIONS = {
  width: 300,
  height: 300,
} as const;

// Intrinsic ratio matches 9152 x 7476 (~1.2242:1) scaled to navbar height
export const BRAND_LOGO_DIMENSIONS = {
  width: 135,
  height: 110,
} as const;

const decodedImageCache = new Set<string>();
const inflightPreloads = new Map<string, Promise<void>>();
const failedPrimaryImageUrls = new Set<string>();

export function isImageDecoded(url: string): boolean {
  return decodedImageCache.has(url);
}

export function markImageDecoded(url: string): void {
  decodedImageCache.add(url);
}

export function markPrimaryImageFailed(url: string): void {
  failedPrimaryImageUrls.add(url);
}

export function hasPrimaryImageFailed(url: string): boolean {
  return failedPrimaryImageUrls.has(url);
}

/**
 * Resolves the local website-server fallback URL for a remote/CDN image URL.
 */
export function getFallbackImageUrl(
  primaryUrl: string,
  explicitFallback?: string
): string | undefined {
  if (explicitFallback && explicitFallback !== primaryUrl) {
    return explicitFallback;
  }

  if (
    primaryUrl === SPINNING_LOGO_URL ||
    primaryUrl.startsWith(`${CDN_ORIGIN}/spinning.gif`)
  ) {
    return SPINNING_LOGO_FALLBACK_URL;
  }

  if (
    primaryUrl === BRAND_LOGO_URL ||
    primaryUrl.startsWith(`${CDN_ORIGIN}/logo.png`)
  ) {
    return BRAND_LOGO_FALLBACK_URL;
  }

  if (primaryUrl.startsWith(`${CDN_ORIGIN}/`)) {
    const relativePath = primaryUrl.slice(`${CDN_ORIGIN}/`.length).split('?')[0];
    if (relativePath) {
      return `/assets/images/${relativePath}`;
    }
  }

  return undefined;
}

/**
 * Returns the initial image URL to attempt, immediately using the website-server
 * fallback if the primary CDN URL has already failed or timed out in this session.
 */
export function getInitialImageUrl(
  primaryUrl: string,
  explicitFallback?: string
): string {
  const fallback = getFallbackImageUrl(primaryUrl, explicitFallback);
  if (fallback && failedPrimaryImageUrls.has(primaryUrl)) {
    return fallback;
  }
  return primaryUrl;
}

/**
 * Asynchronously decodes an already-loaded HTMLImageElement off the main thread
 * before revealing it in the UI to prevent frame drops on large assets.
 */
export function decodeImageElement(img: HTMLImageElement, url: string): Promise<void> {
  if (decodedImageCache.has(url)) {
    return Promise.resolve();
  }

  if (typeof img.decode === 'function') {
    return img
      .decode()
      .catch(() => {
        // Fallback gracefully if browser cannot async-decode animated GIF frames
      })
      .finally(() => {
        decodedImageCache.add(url);
      });
  }

  decodedImageCache.add(url);
  return Promise.resolve();
}

/**
 * Preloads and decodes an image in the background with deduplication,
 * 60-second connection timeout, and automatic fallback to website-server assets.
 */
export function preloadImage(
  url: string,
  priority: 'high' | 'low' | 'auto' = 'low',
  timeoutMs: number = IMAGE_LOAD_TIMEOUT_MS
): Promise<void> {
  const initialUrl = getInitialImageUrl(url);
  if (typeof window === 'undefined' || decodedImageCache.has(initialUrl)) {
    return Promise.resolve();
  }

  const existing = inflightPreloads.get(initialUrl);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      img.fetchPriority = priority;
    }

    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timerId);
      img.onload = null;
      img.onerror = null;
      inflightPreloads.delete(initialUrl);
    };

    const handleFailure = () => {
      if (settled) return;
      settled = true;
      cleanup();

      const fallback = getFallbackImageUrl(url);
      if (initialUrl === url && fallback) {
        markPrimaryImageFailed(url);
        preloadImage(fallback, priority, timeoutMs).then(resolve);
        return;
      }

      resolve();
    };

    const timerId = window.setTimeout(() => {
      if (img.complete && img.naturalWidth > 0) {
        if (settled) return;
        settled = true;
        cleanup();
        decodeImageElement(img, initialUrl).finally(resolve);
        return;
      }
      handleFailure();
    }, timeoutMs);

    img.onload = () => {
      if (settled) return;
      settled = true;
      cleanup();
      decodeImageElement(img, initialUrl).finally(resolve);
    };

    img.onerror = handleFailure;
    img.src = initialUrl;
  });

  inflightPreloads.set(initialUrl, promise);
  return promise;
}

/**
 * Schedules low-priority background preloading during browser idle time.
 */
export function scheduleIdlePreload(url: string): () => void {
  const targetUrl = getInitialImageUrl(url);
  if (typeof window === 'undefined' || decodedImageCache.has(targetUrl)) {
    return () => {};
  }

  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (typeof win.requestIdleCallback === 'function') {
    const idleId = win.requestIdleCallback(
      () => {
        void preloadImage(url, 'low');
      },
      { timeout: 3000 }
    );
    return () => {
      if (typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
    };
  }

  const timerId = window.setTimeout(() => {
    void preloadImage(url, 'low');
  }, 1200);

  return () => window.clearTimeout(timerId);
}
