import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Check } from 'lucide-react';

interface NewsletterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BEEHIIV_FORM_ID = '163ff4be-678a-4981-86bd-4cbf435aa80a';
const PUBLICATION_URL = 'https://news.drunkponies.com/';

export const NewsletterModal: React.FC<NewsletterModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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

  // Prevent background scrolling and focus input when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Auto focus email input on open
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = '';
      };
    } else {
      document.body.style.overflow = '';
      // Reset submission state when modal closes
      setIsSubmitting(false);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (!email || !email.includes('@')) {
      e.preventDefault();
      return;
    }

    setIsSubmitting(true);

    // The form action naturally submits via POST to the hidden iframe.
    // Transition to the success state after standard browser POST dispatch.
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 600);
  };

  const handleReset = () => {
    setEmail('');
    setIsSubmitted(false);
    setIsSubmitting(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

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

            {/* Hidden Sink Iframe for seamless submission without page reload */}
            <iframe
              name="beehiiv_hidden_frame"
              id="beehiiv_hidden_frame"
              title="beehiiv form submission sink"
              className="hidden"
              aria-hidden="true"
            />

            {/* Main Interactive Form or Success State */}
            <div className="my-4">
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
                    we've sent a verification link to{' '}
                    <span className="font-semibold text-black underline underline-offset-2">
                      {email}
                    </span>
                    . please click the link to confirm your subscription.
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
                <form
                  id="beehiiv-subscribe-form"
                  action="https://subscribe-forms.beehiiv.com/api/submit"
                  method="POST"
                  target="beehiiv_hidden_frame"
                  onSubmit={handleSubmit}
                  className="space-y-3"
                >
                  {/* Required Beehiiv Embed Form Identifier */}
                  <input
                    type="hidden"
                    name="form_id"
                    value={BEEHIIV_FORM_ID}
                  />
                  <input
                    type="hidden"
                    name="referrer"
                    value={typeof window !== 'undefined' ? window.location.href : 'https://drunkponies.com'}
                  />
                  {/* Duplicate email field names to satisfy standard and nested Beehiiv params */}
                  <input
                    type="hidden"
                    name="email"
                    value={email}
                  />

                  <div className="flex flex-col sm:flex-row items-stretch gap-2">
                    <div className="relative flex-1">
                      <input
                        ref={inputRef}
                        type="email"
                        id="form_email"
                        name="form[email]"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="enter your email"
                        required
                        disabled={isSubmitting}
                        className="w-full h-11 px-3.5 py-2 border border-black bg-white text-black text-xs sm:text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black transition-all disabled:opacity-50"
                      />
                    </div>
                    <button
                      type="submit"
                      id="subscribe-submit-btn"
                      disabled={isSubmitting}
                      className="h-11 px-5 border border-black bg-black text-white text-xs sm:text-sm font-normal hover:bg-neutral-800 active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer disabled:opacity-50 select-none whitespace-nowrap flex items-center justify-center shrink-0"
                    >
                      {isSubmitting ? 'subscribing...' : 'subscribe'}
                    </button>
                  </div>
                </form>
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
