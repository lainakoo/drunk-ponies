import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink } from 'lucide-react';

interface NewsletterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BEEHIIV_FORM_ID = '163ff4be-678a-4981-86bd-4cbf435aa80a';
const BEEHIIV_IFRAME_SRC = `https://subscribe-forms.beehiiv.com/v3/forms/${BEEHIIV_FORM_ID}?layout=slim`;

export const NewsletterModal: React.FC<NewsletterModalProps> = ({ isOpen, onClose }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [iframeHeight, setIframeHeight] = useState<number>(76);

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

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsLoading(true);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Listen to Beehiiv iframe resize and message events
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (
        typeof e.origin === 'string' &&
        (e.origin === 'https://subscribe-forms.beehiiv.com' ||
          e.origin.includes('beehiiv.com'))
      ) {
        const data = e.data;
        if (data?.type === 'beehiiv:styles') {
          if (data.payload?.height) {
            const h = parseInt(data.payload.height, 10);
            if (!isNaN(h) && h > 0) {
              setIframeHeight(h);
            }
          }
          setIsLoading(false);
        } else if (data?.type === 'beehiiv:child-loaded') {
          setIsLoading(false);
          if (iframeRef.current?.contentWindow) {
            iframeRef.current.contentWindow.postMessage(
              { type: 'beehiiv:parent-loaded', payload: { handlesRedirect: true } },
              '*'
            );
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Ensure Beehiiv loader script is also present for attribution/tracking
  useEffect(() => {
    const existing = document.querySelector(`script[data-beehiiv-form="${BEEHIIV_FORM_ID}"]`);
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://subscribe-forms.beehiiv.com/v3/loader.js';
      script.async = true;
      script.setAttribute('data-beehiiv-form', BEEHIIV_FORM_ID);
      document.head.appendChild(script);
    }
  }, []);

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
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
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

            {/* Embed Container with Skeleton Loading State */}
            <div className="relative w-full my-3 min-h-[76px] flex flex-col justify-center">
              {isLoading && (
                <div
                  aria-hidden="true"
                  className="w-full py-3 px-3 space-y-2 animate-pulse border border-black/10 bg-neutral-50"
                >
                  <div className="flex gap-2">
                    <div className="h-11 flex-1 bg-neutral-200 border border-black/10" />
                    <div className="h-11 w-24 bg-neutral-900" />
                  </div>
                </div>
              )}

              <iframe
                ref={iframeRef}
                src={BEEHIIV_IFRAME_SRC}
                title="subscribe to drunk ponies newsletter"
                scrolling="no"
                className={`w-full border-0 transition-opacity duration-200 block ${
                  isLoading ? 'opacity-0 absolute inset-0 pointer-events-none' : 'opacity-100 relative'
                }`}
                style={{ height: `${iframeHeight}px`, minHeight: '64px' }}
                onLoad={() => {
                  setTimeout(() => setIsLoading(false), 150);
                }}
              />
            </div>

            {/* Fallback external link */}
            <div className="mt-5 pt-3 border-t border-black/10 flex items-center justify-between text-[11px] text-neutral-500">
              <span>powered by beehiiv</span>
              <a
                href="https://news.drunkponies.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-black transition-colors"
              >
                <span>open in browser</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
