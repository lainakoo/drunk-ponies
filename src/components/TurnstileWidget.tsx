import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useTheme } from '../lib/theme';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileRenderOptions {
  sitekey: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'flexible' | 'compact';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: (errorCode?: string) => void;
  'timeout-callback'?: () => void;
}

interface TurnstileApi {
  render: (container: string | HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstileScriptPromise: Promise<TurnstileApi> | null = null;

function waitForTurnstileGlobal(timeoutMs = 5000): Promise<TurnstileApi> {
  return new Promise((resolve, reject) => {
    if (window.turnstile) {
      resolve(window.turnstile);
      return;
    }

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      if (window.turnstile) {
        window.clearInterval(interval);
        resolve(window.turnstile);
        return;
      }
      if (Date.now() - startedAt >= timeoutMs) {
        window.clearInterval(interval);
        reject(new Error('cloudflare turnstile timed out while initializing.'));
      }
    }, 50);
  });
}

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('turnstile can only run in the browser.'));
  }

  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-turnstile-script="true"], script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]',
    );

    const handleLoaded = () => {
      waitForTurnstileGlobal()
        .then(resolve)
        .catch((err) => {
          turnstileScriptPromise = null;
          reject(err);
        });
    };

    const handleFailed = () => {
      turnstileScriptPromise = null;
      if (existing && !existing.dataset.turnstileLoaded) {
        existing.remove();
      }
      reject(
        new Error(
          'could not load cloudflare verification. check your connection or ad-blocker and retry.',
        ),
      );
    };

    if (existing) {
      if (window.turnstile) {
        handleLoaded();
        return;
      }
      existing.addEventListener('load', handleLoaded, { once: true });
      existing.addEventListener('error', handleFailed, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.dataset.turnstileScript = 'true';
    script.addEventListener(
      'load',
      () => {
        script.dataset.turnstileLoaded = 'true';
        handleLoaded();
      },
      { once: true },
    );
    script.addEventListener(
      'error',
      () => {
        script.remove();
        turnstileScriptPromise = null;
        reject(
          new Error(
            'could not load cloudflare verification. check your connection or ad-blocker and retry.',
          ),
        );
      },
      { once: true },
    );

    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

interface TurnstileWidgetProps {
  siteKey: string;
  onTokenChange: (token: string | null) => void;
  resetCounter?: number;
}

export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  siteKey,
  onTokenChange,
  resetCounter = 0,
}) => {
  const { isDark } = useTheme();
  const widgetTheme = isDark ? 'dark' : 'light';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const prevResetCounterRef = useRef(resetCounter);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);

  onTokenChangeRef.current = onTokenChange;

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;
    onTokenChangeRef.current(null);
    setLoading(true);
    setErrorMessage('');

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;

        containerRef.current.innerHTML = '';
        const id = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: widgetTheme,
          size: 'flexible',
          callback: (token) => {
            if (cancelled) return;
            setErrorMessage('');
            onTokenChangeRef.current(token);
          },
          'expired-callback': () => {
            if (cancelled) return;
            onTokenChangeRef.current(null);
          },
          'timeout-callback': () => {
            if (cancelled) return;
            onTokenChangeRef.current(null);
          },
          'error-callback': () => {
            if (cancelled) return;
            onTokenChangeRef.current(null);
            setErrorMessage('cloudflare verification failed. retry below before signing in.');
          },
        });

        widgetIdRef.current = id;
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        onTokenChangeRef.current(null);
        setLoading(false);
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'could not load cloudflare verification. retry below.',
        );
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors if the node was already removed
        }
      }
      widgetIdRef.current = null;
    };
  }, [siteKey, widgetTheme, loadAttempt]);

  useEffect(() => {
    if (resetCounter === prevResetCounterRef.current) return;
    prevResetCounterRef.current = resetCounter;
    onTokenChangeRef.current(null);
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        setLoadAttempt((attempt) => attempt + 1);
      }
    }
  }, [resetCounter]);

  if (!siteKey) return null;

  return (
    <div className="space-y-2">
      {loading && !errorMessage && (
        <div className="border border-black/20 dark:border-white/25 px-3 py-2 text-xs text-neutral-600 dark:text-neutral-300">
          loading cloudflare verification…
        </div>
      )}

      <div ref={containerRef} className="w-full overflow-x-auto" />

      {errorMessage && (
        <div className="border border-red-600/60 dark:border-red-400/60 bg-red-50/50 dark:bg-red-950/30 p-2.5 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setLoadAttempt((attempt) => attempt + 1)}
            className="inline-flex items-center gap-1 border border-current px-2 py-1 text-[11px] shrink-0 hover:opacity-75 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>retry</span>
          </button>
        </div>
      )}
    </div>
  );
};
