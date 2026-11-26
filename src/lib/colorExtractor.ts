import { getFallbackImageUrl } from './imageAssets';

/**
 * Color extraction utility to determine the most heavily used (dominant) color
 * on cover artwork for dynamic ambient page backgrounds.
 */

interface RGB {
  r: number;
  g: number;
  b: number;
}

// In-memory cache to avoid re-extracting for the same image URL during a session
const colorCache = new Map<string, string>();

/**
 * Converts rgb values to hex format #rrggbb
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const clamped = Math.max(0, Math.min(255, Math.round(n)));
    return clamped.toString(16).padStart(2, '0');
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Converts a hex color string to RGB object
 */
export function hexToRgb(hex: string): RGB | null {
  const cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length === 3) {
    const r = parseInt(cleanHex[0] + cleanHex[0], 16);
    const g = parseInt(cleanHex[1] + cleanHex[1], 16);
    const b = parseInt(cleanHex[2] + cleanHex[2], 16);
    return { r, g, b };
  }
  if (cleanHex.length === 6) {
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

/**
 * Calculates perceived brightness / relative luminance (0 to 255)
 */
export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 128;
  return 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
}

/**
 * Checks if a hex color is considered dark (luminance < 135)
 */
export function isDarkColor(hex: string): boolean {
  return getLuminance(hex) < 135;
}

/**
 * Extracts the most heavily used (dominant mode) color from an image URL.
 * Quantizes pixels into 16-step RGB buckets and returns the weighted center
 * of the most frequent bucket as a hex color.
 */
export async function extractDominantColor(
  imageUrl: string,
  fallbackColor = '#5a5f96'
): Promise<string> {
  if (!imageUrl) return fallbackColor;
  if (colorCache.has(imageUrl)) {
    return colorCache.get(imageUrl)!;
  }

  // If in browser environment
  if (typeof window === 'undefined') {
    return fallbackColor;
  }

  // Construct test candidates:
  // 1. If it's a drunkponies CDN URL, try same-origin proxy in dev to avoid CORS taint
  // 2. Direct URL with anonymous CORS
  // 3. Website-server local fallback asset if available
  const candidateUrls: string[] = [];
  if (imageUrl.includes('cdn.drunkponies.com')) {
    const filename = imageUrl.split('cdn.drunkponies.com/').pop();
    if (filename) {
      candidateUrls.push(`/api/cdn-proxy/${filename}`);
    }
  }
  candidateUrls.push(imageUrl);
  const serverFallback = getFallbackImageUrl(imageUrl);
  if (serverFallback && !candidateUrls.includes(serverFallback)) {
    candidateUrls.push(serverFallback);
  }

  for (const targetUrl of candidateUrls) {
    try {
      const extractedHex = await new Promise<string>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';

        const timer = setTimeout(() => {
          img.onload = null;
          img.onerror = null;
          reject(new Error('Image extraction timed out'));
        }, 3500);

        img.onload = () => {
          clearTimeout(timer);
          try {
            const size = 48; // 48x48 provides 2,304 sample pixels for high accuracy
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) {
              reject(new Error('Canvas 2D context unavailable'));
              return;
            }

            ctx.drawImage(img, 0, 0, size, size);
            const imageData = ctx.getImageData(0, 0, size, size).data;

            // Quantize into 16-level buckets (16 buckets per channel = 4,096 total possible bins)
            const bucketSize = 16;
            const bucketMap = new Map<string, { count: number; sumR: number; sumG: number; sumB: number }>();

            for (let i = 0; i < imageData.length; i += 4) {
              const a = imageData[i + 3];
              if (a < 128) continue; // skip transparent pixels

              const r = imageData[i];
              const g = imageData[i + 1];
              const b = imageData[i + 2];

              // Quantize to bucket center
              const qR = Math.floor(r / bucketSize) * bucketSize;
              const qG = Math.floor(g / bucketSize) * bucketSize;
              const qB = Math.floor(b / bucketSize) * bucketSize;
              const key = `${qR},${qG},${qB}`;

              const current = bucketMap.get(key);
              if (current) {
                current.count++;
                current.sumR += r;
                current.sumG += g;
                current.sumB += b;
              } else {
                bucketMap.set(key, { count: 1, sumR: r, sumG: g, sumB: b });
              }
            }

            let maxCount = -1;
            let bestR = 90;
            let bestG = 95;
            let bestB = 150;

            bucketMap.forEach((val) => {
              if (val.count > maxCount) {
                maxCount = val.count;
                bestR = Math.round(val.sumR / val.count);
                bestG = Math.round(val.sumG / val.count);
                bestB = Math.round(val.sumB / val.count);
              }
            });

            const hex = rgbToHex(bestR, bestG, bestB);
            resolve(hex);
          } catch (err) {
            reject(err);
          }
        };

        img.onerror = (err) => {
          clearTimeout(timer);
          reject(err);
        };

        img.src = targetUrl;
      });

      if (extractedHex) {
        colorCache.set(imageUrl, extractedHex);
        return extractedHex;
      }
    } catch {
      // Continue to next candidate
    }
  }

  // Fallback to precomputed or default
  colorCache.set(imageUrl, fallbackColor);
  return fallbackColor;
}
