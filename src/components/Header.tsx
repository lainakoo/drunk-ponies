import React from 'react';
import {
  BRAND_LOGO_DIMENSIONS,
  BRAND_LOGO_FALLBACK_URL,
  BRAND_LOGO_URL,
} from '../lib/imageAssets';
import { useResilientImage } from '../lib/useResilientImage';
import { ThemeToggleButton } from '../lib/theme';

interface HeaderProps {
  currentPath?: string;
  onNewsletterClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath = '/',
  onNewsletterClick,
  className = '',
  style,
}) => {
  const {
    imgRef: logoRef,
    currentSrc: logoSrc,
    isLoaded: isLogoReady,
    hasError: hasLogoError,
    handleLoad: handleLogoLoad,
    handleError: handleLogoError,
  } = useResilientImage({
    src: BRAND_LOGO_URL,
    fallbackSrc: BRAND_LOGO_FALLBACK_URL,
  });

  const isTextOnlyRoute =
    currentPath === '/apply' ||
    currentPath === '/terms' ||
    currentPath === '/terms-of-service';

  return (
    <header
      style={style}
      className={`w-full border-b border-black/15 dark:border-white/25 py-2.5 sm:py-3 px-4 sm:px-5 md:px-8 z-40 flex flex-wrap sm:flex-nowrap items-center justify-between gap-y-2 font-['Arial',sans-serif] lowercase text-black dark:text-white sticky top-0 transition-colors duration-300 ${
        className || 'bg-white/95 dark:bg-black/95 backdrop-blur-xs'
      }`}
    >
      {/* Left: Brand Logo from CDN with website-server fallback */}
      <div className="flex items-center sm:w-20 md:w-28 shrink-0 order-1">
        <a
          href="/"
          className="relative inline-flex items-center h-7 w-[34px] sm:h-11 sm:w-[54px] hover:opacity-75 transition-opacity"
          title="drunk ponies"
        >
          {!isLogoReady && !hasLogoError && (
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-neutral-100 dark:bg-neutral-900 animate-pulse border border-black/10 dark:border-white/25"
            />
          )}
          {hasLogoError ? (
            <span className="text-[11px] sm:text-xs font-normal tracking-tight whitespace-nowrap text-black dark:text-white">
              dp
            </span>
          ) : (
            <img
              ref={logoRef}
              src={logoSrc}
              alt="drunk ponies logo"
              width={BRAND_LOGO_DIMENSIONS.width}
              height={BRAND_LOGO_DIMENSIONS.height}
              loading="eager"
              decoding="async"
              fetchPriority={isTextOnlyRoute ? 'high' : 'low'}
              onLoad={handleLogoLoad}
              onError={handleLogoError}
              className={`h-7 sm:h-11 w-auto object-contain transition-opacity duration-300 dark:drop-shadow-[0_0_1.5px_rgba(255,255,255,0.95)] ${
                isLogoReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </a>
      </div>

      {/* Center: Centered Navigation Links */}
      <nav className="order-3 sm:order-2 basis-full sm:basis-auto flex flex-wrap sm:flex-nowrap items-center justify-center gap-x-3.5 gap-y-1.5 sm:gap-4 md:gap-7 sm:flex-1 text-center pt-2 sm:pt-0 border-t border-black/10 dark:border-white/20 sm:border-t-0">
        <a
          href="/apply"
          className={`text-xs sm:text-sm font-normal text-black dark:text-white transition-opacity hover:opacity-50 whitespace-nowrap ${
            currentPath === '/apply' ? 'underline underline-offset-4' : ''
          }`}
        >
          applications
        </a>
        <a
          href="/distribution"
          className={`text-xs sm:text-sm font-normal text-black dark:text-white transition-opacity hover:opacity-50 whitespace-nowrap ${
            currentPath === '/distribution' ? 'underline underline-offset-4' : ''
          }`}
        >
          distribution
        </a>
        {onNewsletterClick ? (
          <button
            type="button"
            onClick={onNewsletterClick}
            className="text-xs sm:text-sm font-normal text-black dark:text-white transition-opacity hover:opacity-50 whitespace-nowrap cursor-pointer"
          >
            newsletter
          </button>
        ) : (
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs sm:text-sm font-normal text-black dark:text-white transition-opacity hover:opacity-50 whitespace-nowrap"
          >
            newsletter
          </a>
        )}
        <a
          href="https://shop.drunkponies.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs sm:text-sm font-normal text-black dark:text-white transition-opacity hover:opacity-50 whitespace-nowrap"
        >
          store
        </a>
        <a
          href="/about"
          className={`text-xs sm:text-sm font-normal text-black dark:text-white transition-opacity hover:opacity-50 whitespace-nowrap ${
            currentPath === '/about' || currentPath === '/about-us' ? 'underline underline-offset-4' : ''
          }`}
        >
          about us
        </a>
      </nav>

      {/* Right: Theme Toggle matching Left width to keep navigation centered */}
      <div className="flex items-center justify-end sm:w-20 md:w-28 shrink-0 order-2 sm:order-3">
        <ThemeToggleButton />
      </div>
    </header>
  );
};
