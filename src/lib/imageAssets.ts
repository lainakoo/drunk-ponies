export const CDN_ORIGIN = 'https://cdn.drunkponies.com';
export const SPINNING_LOGO_URL = `${CDN_ORIGIN}/spinning.gif`;
export const BRAND_LOGO_URL = `${CDN_ORIGIN}/logo.png`;
export const BIPOLAR_DELUXE_COVER_URL = `${CDN_ORIGIN}/bipolardeluxe.jpg`;

export const SPINNING_LOGO_DIMENSIONS = {
  width: 300,
  height: 300,
} as const;

export const BIPOLAR_DELUXE_COVER_DIMENSIONS = {
  width: 600,
  height: 600,
} as const;

// Intrinsic ratio matches 9152 x 7476 (~1.2242:1) scaled to navbar height
export const BRAND_LOGO_DIMENSIONS = {
  width: 135,
  height: 110,
} as const;

const decodedImageCache = new Set<string>();
const inflightPreloads = new Map<string, Promise<void>>();

export function isImageDecoded(url: string): boolean {
  return decodedImageCache.has(url);
}

export function markImageDecoded(url: string): void {
  decodedImageCache.add(url);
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
 * Preloads and decodes an image in the background with deduplication.
 */
export function preloadImage(
  url: string,
  priority: 'high' | 'low' | 'auto' = 'low'
): Promise<void> {
  if (typeof window === 'undefined' || decodedImageCache.has(url)) {
    return Promise.resolve();
  }

  const existing = inflightPreloads.get(url);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      img.fetchPriority = priority;
    }

    const finalize = () => {
      decodeImageElement(img, url).finally(() => {
        inflightPreloads.delete(url);
        resolve();
      });
    };

    img.onload = finalize;
    img.onerror = () => {
      inflightPreloads.delete(url);
      resolve();
    };
    img.src = url;
  });

  inflightPreloads.set(url, promise);
  return promise;
}

/**
 * Schedules low-priority background preloading during browser idle time.
 */
export function scheduleIdlePreload(url: string): () => void {
  if (typeof window === 'undefined' || decodedImageCache.has(url)) {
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
