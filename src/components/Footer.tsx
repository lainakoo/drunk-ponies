import React from 'react';

interface FooterProps {
  onEmailClick?: () => void;
  onNewsletterClick?: () => void;
  currentPath?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const Footer: React.FC<FooterProps> = ({
  currentPath = '/',
  className = '',
  style,
}) => {
  return (
    <footer
      style={style}
      className={`w-full border-t border-black/15 dark:border-white/25 py-8 px-4 sm:px-8 mt-auto flex flex-col items-center justify-center space-y-5 text-center font-['Arial',sans-serif] lowercase text-black dark:text-white z-30 transition-colors duration-300 ${className}`}
    >
      {/* Active Website Links */}
      <nav
        aria-label="Footer navigation"
        className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-8 gap-y-2 text-xs sm:text-sm font-normal text-black dark:text-white"
      >
        <a
          href="/"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/' ? 'underline underline-offset-4' : ''
          }`}
        >
          home
        </a>
        <a
          href="/portal"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/portal' || currentPath === '/login' ? 'underline underline-offset-4' : ''
          }`}
        >
          portal
        </a>
        <a
          href="/links"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/links' || currentPath === '/short-urls' ? 'underline underline-offset-4' : ''
          }`}
        >
          short links
        </a>
      </nav>

      {/* Copyright Information */}
      <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 font-normal text-center select-none pt-1">
        © 2026 drunk ponies / for the drunkest
      </p>
    </footer>
  );
};
