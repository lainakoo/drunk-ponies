import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, ExternalLink } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  email?: string;
}

export const EmailModal: React.FC<EmailModalProps> = ({
  isOpen,
  onClose,
  email = 'contact@drunkponies.com',
}) => {
  const [copied, setCopied] = useState(false);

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

  // Reset copied state whenever modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
    }
  }, [isOpen]);

  const handleCopy = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy email to clipboard', err);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="email-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="email-modal-title"
        >
          <motion.div
            id="email-modal-container"
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-black border border-black dark:border-white p-6 sm:p-7 max-w-md w-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] text-left font-['Arial',sans-serif] lowercase text-black dark:text-white"
          >
            {/* Close Button */}
            <button
              type="button"
              id="close-email-modal-btn"
              onClick={onClose}
              aria-label="Close email modal"
              className="absolute top-4 right-4 p-1.5 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header Badge & Title */}
            <div className="mb-4 pr-8">
              <span className="inline-block border border-black dark:border-white text-black dark:text-white text-[11px] font-normal px-2 py-0.5 mb-2">
                contact
              </span>
              <h2
                id="email-modal-title"
                className="text-xl sm:text-2xl font-normal text-black dark:text-white"
              >
                email us
              </h2>
              <p className="text-xs text-neutral-700 dark:text-neutral-300 mt-1 leading-relaxed">
                click the email address to compose an email, or copy it to your clipboard.
              </p>
            </div>

            {/* Clickable Email Card (Triggers mailto: action) */}
            <a
              href={`mailto:${email}`}
              id="email-mailto-link"
              title={`Click to send mail to ${email}`}
              className="group flex items-center justify-between gap-3 border border-black dark:border-white p-3.5 sm:p-4 bg-neutral-50 dark:bg-neutral-950 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 cursor-pointer mb-3"
            >
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-300 dark:group-hover:text-neutral-600 font-normal mb-0.5">
                  click to open mail app ↗
                </span>
                <span className="block text-sm sm:text-base font-normal text-black dark:text-white group-hover:text-white dark:group-hover:text-black truncate underline decoration-1 underline-offset-4">
                  {email}
                </span>
              </div>
              <div className="w-8 h-8 border border-black dark:border-white group-hover:border-white dark:group-hover:border-black bg-black dark:bg-white group-hover:bg-white dark:group-hover:bg-black text-white dark:text-black group-hover:text-black dark:group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <FontAwesomeIcon icon={faEnvelope} className="w-3.5 h-3.5" />
              </div>
            </a>

            {/* Action Buttons: Copy Email & Open Mail App */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                id="copy-email-action-btn"
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 border border-black dark:border-white py-2 px-3 bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 text-xs font-normal cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>copy email</span>
                  </>
                )}
              </button>

              <a
                href={`mailto:${email}`}
                id="direct-mailto-btn"
                className="flex items-center justify-center gap-2 border border-black dark:border-white py-2 px-3 bg-black dark:bg-white text-white dark:text-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-all duration-200 text-xs font-normal cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>open mail app</span>
              </a>
            </div>

            {/* Submissions Note */}
            <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-white/25 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-300">
              <span>looking to submit music?</span>
              <a
                href="/apply"
                className="underline text-black dark:text-white hover:opacity-60"
              >
                apply here →
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
