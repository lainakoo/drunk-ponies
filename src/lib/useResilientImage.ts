import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  IMAGE_LOAD_TIMEOUT_MS,
  decodeImageElement,
  getFallbackImageUrl,
  getInitialImageUrl,
  isImageDecoded,
  markPrimaryImageFailed,
} from './imageAssets';

export interface UseResilientImageOptions {
  src: string;
  fallbackSrc?: string;
  timeoutMs?: number;
}

export interface UseResilientImageResult {
  imgRef: React.RefObject<HTMLImageElement | null>;
  currentSrc: string;
  isLoaded: boolean;
  hasError: boolean;
  isUsingFallback: boolean;
  handleLoad: (e: React.SyntheticEvent<HTMLImageElement>) => void;
  handleError: () => void;
}

/**
 * Manages loading an image from its primary URL with automatic fallback to
 * the local website-server asset if the image errors or fails to connect
 * within the configured timeout (~60 seconds by default).
 */
export function useResilientImage({
  src,
  fallbackSrc,
  timeoutMs = IMAGE_LOAD_TIMEOUT_MS,
}: UseResilientImageOptions): UseResilientImageResult {
  const resolvedFallback = getFallbackImageUrl(src, fallbackSrc);

  const [currentSrc, setCurrentSrc] = useState<string>(() =>
    getInitialImageUrl(src, fallbackSrc)
  );
  const [isLoaded, setIsLoaded] = useState<boolean>(() =>
    isImageDecoded(getInitialImageUrl(src, fallbackSrc))
  );
  const [hasError, setHasError] = useState<boolean>(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const activeSrcRef = useRef<string>(currentSrc);
  activeSrcRef.current = currentSrc;

  // Reset state when primary src or fallbackSrc changes
  useEffect(() => {
    const nextInitial = getInitialImageUrl(src, fallbackSrc);
    setCurrentSrc(nextInitial);
    setIsLoaded(isImageDecoded(nextInitial));
    setHasError(false);
  }, [src, fallbackSrc]);

  const switchToFallbackOrError = useCallback(() => {
    if (
      activeSrcRef.current === src &&
      resolvedFallback &&
      resolvedFallback !== src
    ) {
      markPrimaryImageFailed(src);
      setCurrentSrc(resolvedFallback);
      setIsLoaded(isImageDecoded(resolvedFallback));
      setHasError(false);
      return;
    }

    setHasError(true);
    setIsLoaded(true);
  }, [src, resolvedFallback]);

  useEffect(() => {
    let active = true;
    const img = imgRef.current;

    if (img && img.complete && img.naturalWidth > 0) {
      if (!isLoaded) {
        decodeImageElement(img, currentSrc).then(() => {
          if (active && activeSrcRef.current === currentSrc) {
            setIsLoaded(true);
          }
        });
      }
      return () => {
        active = false;
      };
    }

    if (isLoaded || hasError) {
      return () => {
        active = false;
      };
    }

    const timerId = window.setTimeout(() => {
      if (!active) return;
      const currentImg = imgRef.current;
      if (currentImg && currentImg.complete && currentImg.naturalWidth > 0) {
        decodeImageElement(currentImg, currentSrc).then(() => {
          if (active && activeSrcRef.current === currentSrc) {
            setIsLoaded(true);
          }
        });
        return;
      }

      switchToFallbackOrError();
    }, timeoutMs);

    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [currentSrc, isLoaded, hasError, timeoutMs, switchToFallbackOrError]);

  const handleLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const loadedUrl = activeSrcRef.current;
    const img = e.currentTarget;
    decodeImageElement(img, loadedUrl).then(() => {
      if (activeSrcRef.current === loadedUrl) {
        setIsLoaded(true);
        setHasError(false);
      }
    });
  }, []);

  const handleError = useCallback(() => {
    switchToFallbackOrError();
  }, [switchToFallbackOrError]);

  return {
    imgRef,
    currentSrc,
    isLoaded,
    hasError,
    isUsingFallback: Boolean(resolvedFallback && currentSrc === resolvedFallback),
    handleLoad,
    handleError,
  };
}
