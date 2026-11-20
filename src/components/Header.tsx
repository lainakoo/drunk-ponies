import React, { useEffect, useRef, useState } from 'react';
import {
  BRAND_LOGO_DIMENSIONS,
  BRAND_LOGO_URL,
  decodeImageElement,
  isImageDecoded,
} from '../lib/imageAssets';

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
  const [isLogoReady, setIsLogoReady] = useState<boolean>(() => isImageDecoded(BRAND_LOGO_URL));
  const [hasLogoError, setHasLogoError] = useState<boolean>(false);
  const logoRef = useRef<HTMLImageElement>(null);

  const isTextOnlyRoute =
    currentPath === '/apply' ||
    currentPath === '/terms' ||
    currentPath === '/terms-of-service';

  useEffect(() => {
    const img = logoRef.current;
    if (img && img.complete && img.naturalWidth > 0 && !isLogoReady) {
      let active = true;
      decodeImageElement(img, BRAND_LOGO_URL).then(() => {
        if (active) setIsLogoReady(true);
      });
      return () => {
        active = false;
      };
    }
  }, [isLogoReady]);

  const handleLogoLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    decodeImageElement(img, BRAND_LOGO_URL).then(() => {
      setIsLogoReady(true);
    });
  };

  return (
    <header
      style={style}
      className={`w-full border-b border-black/10 py-2.5 sm:py-3 px-4 sm:px-5 md:px-8 z-40 flex flex-wrap sm:flex-nowrap items-center justify-between gap-y-2 font-['Arial',sans-serif] lowercase text-black sticky top-0 transition-colors duration-500 ${
        className || 'bg-white/95 backdrop-blur-xs'
      }`}
    >
      {/* Left: Brand Logo from CDN */}
      <div className="flex items-center lg:w-64 shrink-0 order-1">
        <a
          href="/"
          className="relative inline-flex items-center h-7 w-[34px] sm:h-11 sm:w-[54px] hover:opacity-75 transition-opacity"
          title="drunk ponies"
        >
          {!isLogoReady && !hasLogoError && (
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-neutral-100 animate-pulse border border-black/10"
            />
          )}
          {hasLogoError ? (
            <span className="text-[11px] sm:text-xs font-normal tracking-tight whitespace-nowrap">
              dp
            </span>
          ) : (
            <img
              ref={logoRef}
              src={BRAND_LOGO_URL}
              alt="drunk ponies logo"
              width={BRAND_LOGO_DIMENSIONS.width}
              height={BRAND_LOGO_DIMENSIONS.height}
              loading="eager"
              decoding="async"
              fetchPriority={isTextOnlyRoute ? 'high' : 'low'}
              onLoad={handleLogoLoad}
              onError={() => {
                setHasLogoError(true);
                setIsLogoReady(true);
              }}
              className={`h-7 sm:h-11 w-auto object-contain transition-opacity duration-300 ${
                isLogoReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </a>
      </div>

      {/* Center: Centered Navigation Links */}
      <nav className="order-3 sm:order-2 basis-full sm:basis-auto flex items-center justify-center gap-3.5 sm:gap-4 md:gap-7 sm:flex-1 text-center pt-2 sm:pt-0 border-t border-black/10 sm:border-t-0">
        <a
          href="/apply"
          className={`text-xs sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap ${
            currentPath === '/apply' ? 'underline underline-offset-4' : ''
          }`}
        >
          applications
        </a>
        {onNewsletterClick ? (
          <button
            type="button"
            onClick={onNewsletterClick}
            className="text-xs sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap cursor-pointer"
          >
            newsletter
          </button>
        ) : (
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap"
          >
            newsletter
          </a>
        )}
        <a
          href="https://shop.drunkponies.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap"
        >
          store
        </a>
        <a
          href="/about"
          className={`text-xs sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap ${
            currentPath === '/about' || currentPath === '/about-us' ? 'underline underline-offset-4' : ''
          }`}
        >
          about us
        </a>
      </nav>

      {/* Right: Distro & Client Email Login Buttons */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 lg:w-64 shrink-0 order-2 sm:order-3">
        <a
          href="https://web.labelcaster.com/signin"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center text-[11px] sm:text-xs font-normal text-black bg-white border border-black px-2.5 py-1.5 sm:px-3.5 sm:py-2 hover:bg-black hover:text-white transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          distro login
        </a>
        <a
          href="https://outlook.com/drunkponies.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center text-[11px] sm:text-xs font-normal text-black bg-white border border-black px-2.5 py-1.5 sm:px-3.5 sm:py-2 hover:bg-black hover:text-white transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          client email login
        </a>
      </div>
    </header>
  );
};
