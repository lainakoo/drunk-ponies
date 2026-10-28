import React, { Suspense } from 'react';
import { ClerkFailed, ClerkLoading, Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';
import { isClerkConfigured } from '../clerkConfig';

interface HeaderProps {
  currentPath?: string;
  onNewsletterClick?: () => void;
}

function FallbackAuthLinks({ currentPath }: { currentPath: string }) {
  return (
    <>
      <a
        href="/sign-in"
        className={`text-[11px] sm:text-xs font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap ${
          currentPath === '/sign-in' ? 'underline underline-offset-4' : ''
        }`}
      >
        sign in
      </a>
      <a
        href="/sign-up"
        className="text-[11px] sm:text-xs font-normal border border-black px-2 py-0.5 sm:px-2.5 sm:py-1 bg-black text-white hover:bg-white hover:text-black transition-colors whitespace-nowrap"
      >
        sign up
      </a>
    </>
  );
}

export const Header: React.FC<HeaderProps> = ({ currentPath = '/', onNewsletterClick }) => {
  return (
    <header className="w-full border-b border-black/10 bg-white/95 backdrop-blur-xs py-3 px-3 sm:px-8 z-40 flex items-center justify-between font-['Arial',sans-serif] lowercase text-black sticky top-0 gap-2">
      {/* Left: Brand Logo from public/assets/images/logo.png */}
      <div className="flex items-center w-9 sm:w-36 shrink-0">
        <a href="/" className="block hover:opacity-75 transition-opacity" title="drunk ponies">
          <img
            src="/assets/images/logo.png"
            alt="drunk ponies logo"
            className="h-7 sm:h-11 w-auto object-contain"
          />
        </a>
      </div>

      {/* Center: Centered Navigation Links */}
      <nav className="flex items-center justify-center gap-2 sm:gap-6 md:gap-8 flex-1 text-center px-1">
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

      {/* Right: Clerk Auth Controls */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 min-w-[3.5rem] sm:w-36 shrink-0">
        {isClerkConfigured ? (
          <Suspense fallback={<FallbackAuthLinks currentPath={currentPath} />}>
            <ClerkLoading>
              <FallbackAuthLinks currentPath={currentPath} />
            </ClerkLoading>
            <ClerkFailed>
              <FallbackAuthLinks currentPath={currentPath} />
            </ClerkFailed>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="text-[11px] sm:text-xs font-normal text-black transition-opacity hover:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  sign in
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="text-[11px] sm:text-xs font-normal border border-black px-2 py-0.5 sm:px-2.5 sm:py-1 bg-black text-white hover:bg-white hover:text-black transition-colors whitespace-nowrap cursor-pointer"
                >
                  sign up
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </Suspense>
        ) : (
          <FallbackAuthLinks currentPath={currentPath} />
        )}
      </div>
    </header>
  );
};
