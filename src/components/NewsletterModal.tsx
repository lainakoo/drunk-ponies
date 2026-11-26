import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Check, AlertCircle, RotateCcw } from 'lucide-react';

interface NewsletterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type NewsletterErrorKind = 'load' | 'submission' | 'offline';

interface NewsletterErrorState {
  title: string;
  message: string;
  kind: NewsletterErrorKind;
}

const BEEHIIV_FORM_ID = '163ff4be-678a-4981-86bd-4cbf435aa80a';
const BEEHIIV_API_URL = `https://subscribe-forms.beehiiv.com/api/v3/forms/${BEEHIIV_FORM_ID}`;
const BEEHIIV_DEFAULT_FORM_URL = `https://subscribe-forms.beehiiv.com/v3/forms/${BEEHIIV_FORM_ID}`;
const PUBLICATION_URL = 'https://news.drunkponies.com/';
const API_TIMEOUT_MS = 8000;
const HANDSHAKE_TIMEOUT_MS = 6500;

function getFriendlyHttpError(status: number): { title: string; message: string } {
  if (status === 404) {
    return {
      title: 'signup form unavailable',
      message:
        'this newsletter signup form could not be found. you can still subscribe directly on our publication page below.',
    };
  }
  if (status === 429) {
    return {
      title: 'too many requests',
      message:
        'our newsletter service is receiving too many requests right now. please wait a moment and try again.',
    };
  }
  if (status >= 500) {
    return {
      title: 'service temporarily unavailable',
      message:
        'our newsletter service is experiencing a temporary server issue. please try again in a moment or subscribe directly below.',
    };
  }
  return {
    title: 'unable to load signup form',
    message:
      'we could not connect to the newsletter service right now. please try again or subscribe directly on our publication.',
  };
}

function extractPostMessageError(data: Record<string, unknown>): string {
  const payload =
    data.payload && typeof data.payload === 'object'
      ? (data.payload as Record<string, unknown>)
      : null;

  const candidates = [payload?.message, payload?.error, data.message, data.error];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim().toLowerCase();
    }
  }

  if (payload && typeof payload.templateString === 'string' && typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(payload.templateString, 'text/html');
      const text = doc.body?.textContent?.replace(/\s+/g, ' ').trim();
      if (text) {
        return text.toLowerCase();
      }
    } catch {
      // Ignore DOMParser errors and fall through to friendly default
    }
  }

  return "we couldn't complete your subscription right now. please check your email address and connection, then try again.";
}

export const NewsletterModal: React.FC<NewsletterModalProps> = ({ isOpen, onClose }) => {
  const [iframeHeight, setIframeHeight] = useState<string>('64px');
  const [isHandshakeComplete, setIsHandshakeComplete] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [resolvedFormBaseUrl, setResolvedFormBaseUrl] = useState<string>(BEEHIIV_DEFAULT_FORM_URL);
  const [error, setError] = useState<NewsletterErrorState | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const handshakeCompleteRef = useRef<boolean>(false);

  const markHandshakeComplete = useCallback(() => {
    handshakeCompleteRef.current = true;
    setIsHandshakeComplete(true);
    setError((prev) => (prev?.kind === 'load' ? null : prev));
  }, []);

  // Dynamically sync Beehiiv's computed iframe height onto the DOM node
  useEffect(() => {
    if (iframeRef.current) {
      iframeRef.current.style.height = iframeHeight;
    }
  }, [iframeHeight, isOpen, retryCount, isSubmitted, error]);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Monitor browser online/offline connectivity while modal is open
  useEffect(() => {
    if (!isOpen || isSubmitted) return;

    const handleOffline = () => {
      setError({
        title: 'connection lost',
        message:
          'your internet connection appears to be offline. please reconnect and try again, or open our publication once back online.',
        kind: 'offline',
      });
    };

    const handleOnline = () => {
      setError((prev) => {
        if (prev?.kind === 'offline') {
          if (!handshakeCompleteRef.current) {
            setRetryCount((count) => count + 1);
          }
          return null;
        }
        return prev;
      });
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [isOpen, isSubmitted]);

  // Verify Beehiiv API availability, lock scroll, and guard against silent load failures
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    handshakeCompleteRef.current = false;
    setIsHandshakeComplete(false);
    setIsSubmitted(false);
    setError(null);
    setIframeHeight('64px');

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError({
        title: 'you are offline',
        message:
          'please check your internet connection and try again to subscribe to the drunk ponies newsletter.',
        kind: 'offline',
      });
      return () => {
        document.body.style.overflow = '';
      };
    }

    let isCancelled = false;
    let didTimeout = false;
    const controller = new AbortController();

    const apiTimeoutId = setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, API_TIMEOUT_MS);

    // Proactively verify form configuration endpoint so API failures never fail silently
    fetch(BEEHIIV_API_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (response) => {
        clearTimeout(apiTimeoutId);
        if (isCancelled) return;

        if (!response.ok) {
          if (!handshakeCompleteRef.current) {
            const friendly = getFriendlyHttpError(response.status);
            setError({ ...friendly, kind: 'load' });
          }
          return;
        }

        const data: unknown = await response.json();
        if (isCancelled) return;

        const formObj =
          data &&
          typeof data === 'object' &&
          'form' in data &&
          (data as { form?: unknown }).form &&
          typeof (data as { form: unknown }).form === 'object'
            ? ((data as { form: Record<string, unknown> }).form)
            : null;

        if (!formObj) {
          if (!handshakeCompleteRef.current) {
            setError({
              title: 'signup form unavailable',
              message:
                'we received an unexpected response from the newsletter service. please try again or subscribe directly on our publication.',
              kind: 'load',
            });
          }
          return;
        }

        if (typeof formObj.url === 'string' && formObj.url.startsWith('https://')) {
          setResolvedFormBaseUrl(formObj.url);
        }
      })
      .catch(() => {
        clearTimeout(apiTimeoutId);
        if (isCancelled || handshakeCompleteRef.current) return;

        if (didTimeout) {
          setError({
            title: 'request timed out',
            message:
              'connecting to the newsletter service took too long. please check your connection and try again.',
            kind: 'load',
          });
        } else {
          setError({
            title: 'unable to reach newsletter service',
            message:
              'we could not connect to our newsletter provider. ad blockers, strict privacy settings, or a network error may be blocking the request.',
            kind: 'load',
          });
        }
      });

    // Handshake fallback timer: catches silent iframe blocks where postMessage never arrives
    const handshakeTimerId = setTimeout(() => {
      if (!isCancelled && !handshakeCompleteRef.current) {
        setError((prev) =>
          prev ?? {
            title: 'having trouble loading the form',
            message:
              'the signup form did not finish loading. ad blockers, privacy extensions, or a slow connection may be preventing it from appearing.',
            kind: 'load',
          }
        );
      }
    }, HANDSHAKE_TIMEOUT_MS);

    return () => {
      isCancelled = true;
      clearTimeout(apiTimeoutId);
      clearTimeout(handshakeTimerId);
      controller.abort();
      document.body.style.overflow = '';
    };
  }, [isOpen, retryCount]);

  // Beehiiv official iframe postMessage protocol handshake & error/success listener
  useEffect(() => {
    if (!isOpen) return;

    const handleMessage = (e: MessageEvent) => {
      // Validate origin: accept messages from beehiiv.com
      if (!e.origin || !e.origin.includes('beehiiv.com')) return;

      const data = e.data;
      if (!data || typeof data !== 'object') return;

      const msgRecord = data as Record<string, unknown>;
      const msgType = typeof msgRecord.type === 'string' ? msgRecord.type : '';

      // 1. Initial Handshake: Beehiiv child iframe signals it has mounted
      if (msgType === 'beehiiv:child-loaded') {
        markHandshakeComplete();

        // Respond to child so it knows parent is listening, which triggers style computation
        try {
          if (e.source && typeof (e.source as WindowProxy).postMessage === 'function') {
            (e.source as WindowProxy).postMessage(
              {
                type: 'beehiiv:parent-loaded',
                payload: { handlesRedirect: true },
              },
              '*'
            );
          }
        } catch {
          setError({
            title: 'form communication issue',
            message:
              'we ran into a browser security restriction while initializing the form. please try again or subscribe directly below.',
            kind: 'submission',
          });
        }
      }

      // 2. Size adjustment: Beehiiv child calculates its exact form dimensions
      else if (msgType === 'beehiiv:styles') {
        markHandshakeComplete();
        const payload =
          msgRecord.payload && typeof msgRecord.payload === 'object'
            ? (msgRecord.payload as Record<string, unknown>)
            : null;
        if (payload && typeof payload.height === 'string') {
          setIframeHeight(payload.height);
        }
      }

      // 3. Human Challenge (Cloudflare / HUMAN): Expand iframe so the challenge is usable
      else if (msgType === 'beehiiv:challenge') {
        markHandshakeComplete();
        const payload =
          msgRecord.payload && typeof msgRecord.payload === 'object'
            ? (msgRecord.payload as Record<string, unknown>)
            : null;
        if (payload && typeof payload.height === 'string') {
          setIframeHeight(payload.height);
        } else {
          setIframeHeight('360px');
        }
      }

      // 4. Challenge resolved: trigger remeasure
      else if (msgType === 'beehiiv:challenge-resolved') {
        try {
          iframeRef.current?.contentWindow?.postMessage({ type: 'beehiiv:resize' }, '*');
        } catch {
          // ignore cross-origin resize warning
        }
      }

      // 5. Successful submission event from Beehiiv
      else if (msgType === 'beehiiv:submitted' || msgType === 'beehiiv:success-toast') {
        setError(null);
        setIsSubmitted(true);
      }

      // 6. Submission or API failure reported by Beehiiv widget
      else if (
        msgType === 'beehiiv:error' ||
        msgType === 'beehiiv:error-toast' ||
        msgType === 'beehiiv:submission-error' ||
        msgType === 'beehiiv:failed' ||
        (msgType.startsWith('beehiiv:') && msgType.includes('error')) ||
        Boolean(msgRecord.error)
      ) {
        setError({
          title: 'subscription failed',
          message: extractPostMessageError(msgRecord),
          kind: 'submission',
        });
      }

      // 7. Redirect event from Beehiiv
      else if (msgType === 'beehiiv:redirect' && typeof msgRecord.url === 'string') {
        window.location.href = msgRecord.url;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [isOpen, markHandshakeComplete]);

  const handleRetry = () => {
    setError(null);
    handshakeCompleteRef.current = false;
    setIsHandshakeComplete(false);
    setIframeHeight('64px');
    setRetryCount((prev) => prev + 1);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setError(null);
    handshakeCompleteRef.current = false;
    setIsHandshakeComplete(false);
    setIframeHeight('64px');
    setRetryCount((prev) => prev + 1);
  };

  const iframeSrc = (() => {
    const referrer =
      typeof window !== 'undefined'
        ? encodeURIComponent(window.location.href)
        : 'https%3A%2F%2Fdrunkponies.com%2F';
    const separator = resolvedFormBaseUrl.includes('?') ? '&' : '?';
    return `${resolvedFormBaseUrl}${separator}layout=slim&referrer=${referrer}`;
  })();

  const isBlockingLoadError = Boolean(error && !isHandshakeComplete);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="newsletter-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="newsletter-modal-title"
        >
          <motion.div
            id="newsletter-modal-container"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-black border border-black dark:border-white p-6 sm:p-7 max-w-lg w-full shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)] text-left font-['Arial',sans-serif] lowercase text-black dark:text-white max-h-[90vh] overflow-y-auto"
          >
            {/* Close Button */}
            <button
              type="button"
              id="close-newsletter-modal-btn"
              onClick={onClose}
              aria-label="Close newsletter modal"
              className="absolute top-4 right-4 p-1.5 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header Badge & Title */}
            <div className="mb-4 pr-8">
              <span className="inline-block border border-black dark:border-white text-black dark:text-white text-[11px] font-normal px-2 py-0.5 mb-2 bg-neutral-50 dark:bg-neutral-950">
                newsletter
              </span>
              <h2
                id="newsletter-modal-title"
                className="text-xl sm:text-2xl font-normal text-black dark:text-white tracking-tight"
              >
                subscribe to drunk ponies
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 mt-1 leading-relaxed">
                get official label announcements, releases, and updates delivered straight to your inbox.
              </p>
            </div>

            {/* Main Interactive Form Area */}
            <div className="my-5 min-h-[64px] relative">
              {isSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="border border-black dark:border-white p-5 bg-neutral-50 dark:bg-neutral-950 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 bg-black dark:bg-white text-white dark:text-black text-xs border border-black dark:border-white">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-normal text-black dark:text-white">
                      check your inbox!
                    </span>
                  </div>
                  <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    we've sent a verification link to your email. please click the link to confirm your subscription.
                  </p>
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-xs border border-black dark:border-white px-3 py-1.5 bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                    >
                      subscribe another email
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-xs border border-black dark:border-white px-3 py-1.5 bg-black dark:bg-white text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      done
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="relative w-full space-y-3">
                  {/* Loading skeleton while verifying API & waiting for form handshake */}
                  {!isHandshakeComplete && !error && (
                    <div
                      aria-hidden="true"
                      className="w-full h-12 border border-black/20 dark:border-white/30 bg-neutral-100 dark:bg-neutral-900 animate-pulse flex items-center justify-between px-4"
                    >
                      <div className="h-3 w-36 bg-neutral-200 dark:bg-neutral-800" />
                      <div className="h-6 w-20 bg-neutral-200 dark:bg-neutral-800" />
                    </div>
                  )}

                  {/* Official Beehiiv Embedded Form Iframe (hidden cleanly if initial API load failed) */}
                  {!isBlockingLoadError && (
                    <div
                      className={`w-full transition-opacity duration-300 ${
                        isHandshakeComplete ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'
                      }`}
                    >
                      <iframe
                        key={retryCount}
                        ref={iframeRef}
                        id="beehiiv-subscribe-frame"
                        src={iframeSrc}
                        title="drunk ponies beehiiv newsletter subscription"
                        scrolling="no"
                        onError={() => {
                          if (!handshakeCompleteRef.current) {
                            setError({
                              title: 'unable to load signup form',
                              message:
                                'the newsletter form failed to load. please check your internet connection or try subscribing directly on our publication.',
                              kind: 'load',
                            });
                          }
                        }}
                        className="w-full h-16 block border-0 overflow-hidden bg-transparent dark:invert"
                      />
                    </div>
                  )}

                  {/* User-Friendly Error Alert Banner (for both API load failures and submission failures) */}
                  {error && (
                    <motion.div
                      id="newsletter-error-alert"
                      role="alert"
                      aria-live="assertive"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border border-black dark:border-white p-4 bg-neutral-50 dark:bg-neutral-950 space-y-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-black dark:text-white font-normal">
                          <span className="inline-flex items-center justify-center w-5 h-5 bg-black dark:bg-white text-white dark:text-black shrink-0">
                            <AlertCircle className="w-3.5 h-3.5" />
                          </span>
                          <span>{error.title}</span>
                        </div>
                        {isHandshakeComplete && (
                          <button
                            type="button"
                            onClick={() => setError(null)}
                            aria-label="Dismiss error message"
                            className="p-0.5 text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {error.message}
                      </p>

                      <div className="pt-0.5 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          id="newsletter-retry-btn"
                          onClick={handleRetry}
                          className="inline-flex items-center gap-1.5 text-xs border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white px-3 py-1.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>try again</span>
                        </button>

                        <a
                          href={PUBLICATION_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black px-3 py-1.5 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
                        >
                          <span>open drunk ponies news</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {/* Footer with Attribution and External Link */}
            <div className="mt-5 pt-3 border-t border-black/15 dark:border-white/25 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>powered by beehiiv</span>
              <a
                href={PUBLICATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-black dark:hover:text-white transition-colors"
              >
                <span>open publication</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

