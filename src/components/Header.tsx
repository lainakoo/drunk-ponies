import React from 'react';

interface HeaderProps {
  currentPath?: string;
  onNewsletterClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentPath = '/', onNewsletterClick }) => {
  return (
    <header className="w-full border-b border-black/10 bg-white/95 backdrop-blur-xs py-3 px-4 sm:px-8 z-40 flex items-center justify-between font-['Arial',sans-serif] lowercase text-black sticky top-0">
      {/* Left: Brand Logo from public/assets/images/logo.png */}
      <div className="flex items-center w-12 sm:w-32 shrink-0">
        <a href="/" className="block hover:opacity-75 transition-opacity" title="drunk ponies">
          <img
            src="/assets/images/logo.png"
            alt="drunk ponies logo"
            className="h-7 sm:h-11 w-auto object-contain"
          />
        </a>
      </div>

      {/* Center: Centered Navigation Links */}
      <nav className="flex items-center justify-center gap-2.5 sm:gap-6 md:gap-8 flex-1 text-center px-1">
        <a
          href="/apply"
          className={`text-[11px] sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap ${
            currentPath === '/apply' ? 'underline underline-offset-4' : ''
          }`}
        >
          applications
        </a>
        {onNewsletterClick ? (
          <button
            type="button"
            onClick={onNewsletterClick}
            className="text-[11px] sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap cursor-pointer"
          >
            newsletter
          </button>
        ) : (
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap"
          >
            newsletter
          </a>
        )}
        <a
          href="https://shop.drunkponies.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap"
        >
          store
        </a>
        <a
          href="/about"
          className={`text-[11px] sm:text-sm font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap ${
            currentPath === '/about' || currentPath === '/about-us' ? 'underline underline-offset-4' : ''
          }`}
        >
          about us
        </a>
      </nav>

      {/* Right: Visual balance spacer matching left logo width for exact centering */}
      <div className="w-12 sm:w-32 shrink-0" aria-hidden="true" />
    </header>
  );
};
