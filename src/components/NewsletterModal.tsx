import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Check, AlertCircle } from 'lucide-react';

interface NewsletterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BEEHIIV_FORM_ID = '163ff4be-678a-4981-86bd-4cbf435aa80a';
const PUBLICATION_URL = 'https://news.drunkponies.com/';

export const NewsletterModal: React.FC<NewsletterModalProps> = ({ isOpen, onClose }) => {
  const [iframeHeight, setIframeHeight] = useState<string>('64px');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showFallbackNotice, setShowFallbackNotice] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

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

  // Prevent background scrolling and reset state when opening
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsLoaded(false);
      setIsSubmitted(false);
      setShowFallbackNotice(false);
      setIframeHeight('64px');

      // Fallback timer: if third-party privacy extensions or ad-blockers block beehiiv.com
      const fallbackTimer = setTimeout(() => {
        setIsLoaded((loaded) => {
          if (!loaded) {
            setShowFallbackNotice(true);
            return true;
          }
          return loaded;
        });
      }, 3500);

      return () => {
        clearTimeout(fallbackTimer);
        document.body.style.overflow = '';
      };
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Beehiiv official iframe postMessage protocol handshake & event listener
  useEffect(() => {
    if (!isOpen) return;

    const handleMessage = (e: MessageEvent) => {
      // Validate origin: accept messages from beehiiv.com
      if (!e.origin || !e.origin.includes('beehiiv.com')) return;

      const data = e.data;
      if (!data || typeof data !== 'object') return;

      // 1. Initial Handshake: Beehiiv child iframe signals it has mounted
      if (data.type === 'beehiiv:child-loaded') {
        setIsLoaded(true);
        setShowFallbackNotice(false);

        // Crucial: Respond to child so it knows parent is listening, which triggers style computation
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
        } catch (err) {
          console.warn('[beehiiv] Parent handshake response warning:', err);
        }
      }

      // 2. Size adjustment: Beehiiv child calculates its exact form dimensions
      else if (data.type === 'beehiiv:styles') {
        setIsLoaded(true);
        setShowFallbackNotice(false);
        if (data.payload && data.payload.height) {
          setIframeHeight(data.payload.height);
        }
      }

      // 3. Human Challenge (Cloudflare Turnstile): Expand iframe so the challenge is usable
      else if (data.type === 'beehiiv:challenge') {
        if (data.payload && data.payload.height) {
          setIframeHeight(data.payload.height);
        } else {
          setIframeHeight('360px');
        }
      }

      // 4. Challenge resolved: trigger remeasure
      else if (data.type === 'beehiiv:challenge-resolved') {
        try {
          iframeRef.current?.contentWindow?.postMessage({ type: 'beehiiv:resize' }, '*');
        } catch {
          // ignore
        }
      }

      // 5. Successful submission event from Beehiiv
      else if (data.type === 'beehiiv:submitted' || data.type === 'beehiiv:success-toast') {
        setIsSubmitted(true);
      }

      // 6. Redirect event from Beehiiv
      else if (data.type === 'beehiiv:redirect' && data.url) {
        window.location.href = data.url;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [isOpen]);

  const handleReset = () => {
    setIsSubmitted(false);
    setIsLoaded(false);
    setIframeHeight('64px');
  };

  const iframeSrc = typeof window !== 'undefined'
    ? `https://subscribe-forms.beehiiv.com/v3/forms/${BEEHIIV_FORM_ID}?layout=slim&referrer=${encodeURIComponent(window.location.href)}`
    : `https://subscribe-forms.beehiiv.com/v3/forms/${BEEHIIV_FORM_ID}?layout=slim&referrer=https%3A%2F%2Fdrunkponies.com%2F`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="newsletter-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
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
            className="relative bg-white border border-black p-6 sm:p-7 max-w-lg w-full shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-left font-['Arial',sans-serif] lowercase text-black max-h-[90vh] overflow-y-auto"
          >
            {/* Close Button */}
            <button
              type="button"
              id="close-newsletter-modal-btn"
              onClick={onClose}
              aria-label="Close newsletter modal"
              className="absolute top-4 right-4 p-1.5 border border-black bg-white hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header Badge & Title */}
            <div className="mb-4 pr-8">
              <span className="inline-block border border-black text-black text-[11px] font-normal px-2 py-0.5 mb-2 bg-neutral-50">
                newsletter
              </span>
              <h2
                id="newsletter-modal-title"
                className="text-xl sm:text-2xl font-normal text-black tracking-tight"
              >
                subscribe to drunk ponies
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1 leading-relaxed">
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
                  className="border border-black p-5 bg-neutral-50 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 bg-black text-white text-xs border border-black">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-normal text-black">
                      check your inbox!
                    </span>
                  </div>
                  <p className="text-xs text-neutral-700 leading-relaxed">
                    we've sent a verification link to your email. please click the link to confirm your subscription.
                  </p>
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-xs border border-black px-3 py-1.5 bg-white hover:bg-black hover:text-white transition-colors cursor-pointer"
                    >
                      subscribe another email
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-xs border border-black px-3 py-1.5 bg-black text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      done
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="relative w-full">
                  {/* Subtle placeholder while iframe initializes */}
                  {!isLoaded && !showFallbackNotice && (
                    <div
                      aria-hidden="true"
                      className="w-full h-11 border border-black/20 bg-neutral-100 animate-pulse flex items-center px-4"
                    >
                      <div className="h-3 w-32 bg-neutral-200" />
                    </div>
                  )}

                  {/* Official Beehiiv Embedded Form Iframe */}
                  <div className={`w-full transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}>
                    <iframe
                      ref={iframeRef}
                      id="beehiiv-subscribe-frame"
                      src={iframeSrc}
                      title="drunk ponies beehiiv newsletter subscription"
                      scrolling="no"
                      onLoad={() => {
                        setIsLoaded(true);
                      }}
                      style={{
                        width: '100%',
                        height: iframeHeight,
                        border: 'none',
                        display: 'block',
                        overflow: 'hidden',
                        backgroundColor: 'transparent',
                      }}
                    />
                  </div>

                  {/* Fallback notice if an ad blocker or privacy extension blocked iframe loading */}
                  {showFallbackNotice && (
                    <div className="border border-black p-4 bg-neutral-50 space-y-2 mt-2">
                      <div className="flex items-center gap-1.5 text-xs text-neutral-800 font-normal">
                        <AlertCircle className="w-4 h-4 text-black shrink-0" />
                        <span>having trouble loading the form?</span>
                      </div>
                      <p className="text-xs text-neutral-600">
                        ad blockers or strict browser privacy settings may prevent third-party forms from embedding. you can subscribe directly on our publication:
                      </p>
                      <a
                        href={PUBLICATION_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs border border-black bg-black text-white px-3 py-1.5 hover:bg-neutral-800 transition-colors"
                      >
                        <span>open drunk ponies news</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer with Attribution and External Link */}
            <div className="mt-5 pt-3 border-t border-black/10 flex items-center justify-between text-[11px] text-neutral-500">
              <span>powered by beehiiv</span>
              <a
                href={PUBLICATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-black transition-colors"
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
