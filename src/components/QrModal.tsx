import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check } from 'lucide-react';

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = React.useState(false);
  const currentUrl = window.location.href;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-black text-black dark:text-white border-2 border-black dark:border-white p-6 max-w-sm w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] text-center relative"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              id="close-qr-modal-btn"
              className="absolute top-3 right-3 p-1 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display text-2xl font-bold uppercase tracking-tight mb-1 text-black dark:text-white">
              SCAN / SHARE
            </h3>
            <p className="text-xs font-mono text-black/70 dark:text-white/75 uppercase mb-4">
              Drunk Ponies Social Hub
            </p>

            {/* Generated clean SVG QR code visual representation */}
            <div className="bg-white p-4 border-2 border-black dark:border-white mx-auto inline-block mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 256 256"
                className="w-48 h-48 mx-auto"
                shapeRendering="crispEdges"
              >
                <rect width="256" height="256" fill="#ffffff" />
                {/* QR Code Position Patterns */}
                {/* Top-Left */}
                <rect x="16" y="16" width="64" height="64" fill="#000000" />
                <rect x="24" y="24" width="48" height="48" fill="#ffffff" />
                <rect x="32" y="32" width="32" height="32" fill="#000000" />

                {/* Top-Right */}
                <rect x="176" y="16" width="64" height="64" fill="#000000" />
                <rect x="184" y="24" width="48" height="48" fill="#ffffff" />
                <rect x="192" y="32" width="32" height="32" fill="#000000" />

                {/* Bottom-Left */}
                <rect x="16" y="176" width="64" height="64" fill="#000000" />
                <rect x="24" y="184" width="48" height="48" fill="#ffffff" />
                <rect x="32" y="192" width="32" height="32" fill="#000000" />

                {/* Data Modules */}
                <rect x="96" y="16" width="16" height="32" fill="#000000" />
                <rect x="128" y="16" width="32" height="16" fill="#000000" />
                <rect x="96" y="64" width="32" height="16" fill="#000000" />
                <rect x="144" y="48" width="16" height="32" fill="#000000" />

                <rect x="16" y="96" width="32" height="16" fill="#000000" />
                <rect x="64" y="96" width="16" height="48" fill="#000000" />
                <rect x="96" y="96" width="64" height="16" fill="#000000" />
                <rect x="176" y="96" width="32" height="16" fill="#000000" />
                <rect x="224" y="96" width="16" height="32" fill="#000000" />

                <rect x="32" y="128" width="16" height="32" fill="#000000" />
                <rect x="96" y="128" width="16" height="32" fill="#000000" />
                <rect x="128" y="128" width="32" height="32" fill="#000000" />
                <rect x="176" y="128" width="32" height="16" fill="#000000" />

                <rect x="96" y="176" width="32" height="16" fill="#000000" />
                <rect x="144" y="176" width="32" height="32" fill="#000000" />
                <rect x="192" y="176" width="16" height="48" fill="#000000" />
                <rect x="224" y="192" width="16" height="48" fill="#000000" />

                <rect x="96" y="208" width="16" height="32" fill="#000000" />
                <rect x="128" y="224" width="48" height="16" fill="#000000" />
              </svg>
            </div>

            <button
              onClick={handleCopy}
              id="copy-qr-url-btn"
              className="w-full flex items-center justify-center gap-2 text-xs font-mono font-bold uppercase tracking-wider py-3 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>URL Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Direct URL</span>
                </>
              )}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
