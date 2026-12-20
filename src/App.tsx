import { useEffect } from 'react';
import { PortalPage } from './components/PortalPage';
import { ShortLinksPage } from './components/ShortLinksPage';

const PORTAL_PATHS = ['/portal', '/portals', '/login', '/logins', '/staff', '/artists'];
const SHORT_LINKS_PATHS = ['/links', '/short-urls'];

function ShutdownPage() {
  useEffect(() => {
    document.title = 'shut down';

    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');
    root.classList.remove('dark');

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', '#ffffff');
    }

    return () => {
      if (hadDark) {
        root.classList.add('dark');
      }
    };
  }, []);

  return (
    <main className="fixed inset-0 bg-white text-black flex items-center justify-center p-6 sm:p-12 overflow-auto font-['Arial',sans-serif] font-bold lowercase">
      <div className="max-w-2xl text-center space-y-6 text-lg sm:text-2xl leading-relaxed font-['Arial',sans-serif] font-bold">
        <p className="font-['Arial',sans-serif] font-bold">
          the drunk ponies brand and company has been shut down as of december 19th, 2026.
        </p>
        <p className="font-['Arial',sans-serif] font-bold">
          thank you for supporting us, and have a amazing day/night. &lt;3
        </p>
      </div>
    </main>
  );
}

export default function App() {
  const rawPath =
    typeof window !== 'undefined'
      ? window.location.pathname.toLowerCase().replace(/\/+$/, '')
      : '';

  const isPortalRoute = Boolean(rawPath && PORTAL_PATHS.includes(rawPath));
  const isShortLinksRoute = Boolean(rawPath && SHORT_LINKS_PATHS.includes(rawPath));
  const isShortRedirectRoute = Boolean(rawPath && rawPath.startsWith('/s/'));
  const isHomeRoute = rawPath === '' || rawPath === '/';

  useEffect(() => {
    if (!isHomeRoute && !isPortalRoute && !isShortLinksRoute && !isShortRedirectRoute) {
      window.location.replace('/');
    }
  }, [isHomeRoute, isPortalRoute, isShortLinksRoute, isShortRedirectRoute]);

  if (isPortalRoute) {
    return <PortalPage />;
  }

  if (isShortLinksRoute) {
    return <ShortLinksPage />;
  }

  if (!isHomeRoute && !isShortRedirectRoute) {
    return null;
  }

  return <ShutdownPage />;
}
