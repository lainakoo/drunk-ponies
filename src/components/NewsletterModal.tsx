import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, ExternalLink } from 'lucide-react';

interface NewsletterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewsletterModal: React.FC<NewsletterModalProps> = ({ isOpen, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    } else {
      document.body.style.overflow = '';
      setIsLoading(true);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Mount Beehiiv embed script when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://subscribe-forms.beehiiv.com/v3/loader.js';
    script.async = true;
    script.setAttribute('data-beehiiv-form', '0b166480-8837-41f6-9e85-6f71a3b03ad2');

    script.onload = () => {
      setTimeout(() => setIsLoading(false), 400);
    };

    container.appendChild(script);

    // Fallback timer in case script load doesn't trigger onLoad callback
    const fallbackTimer = setTimeout(() => {
      setIsLoading(false);
    }, 2500);

    return () => {
      clearTimeout(fallbackTimer);
      if (container) {
        container.innerHTML = '';
      }
    };
  }, [isOpen]);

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

            {/* Skeleton placeholder while Beehiiv form loads */}
            {isLoading && (
              <div
                aria-hidden="true"
                className="py-4 space-y-3 animate-pulse border-t border-black/10 mt-2"
              >
                <div className="h-3 w-32 bg-neutral-200" />
                <div className="h-11 w-full border border-black/10 bg-neutral-50" />
                <div className="h-9 w-28 bg-neutral-200 border border-black/20" />
              </div>
            )}

            {/* Embed Container for Beehiiv Script */}
            <div
              ref={containerRef}
              className={`min-h-[160px] w-full transition-opacity duration-300 ${
                isLoading ? 'opacity-0 h-0 overflow-hidden min-h-0' : 'opacity-100'
              }`}
            />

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
