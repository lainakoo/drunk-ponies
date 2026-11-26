import React from 'react';
import { motion } from 'motion/react';
import { QrCode, Share2, Check } from 'lucide-react';
import {
  BRAND_LOGO_DIMENSIONS,
  BRAND_LOGO_FALLBACK_URL,
  BRAND_LOGO_URL,
} from '../lib/imageAssets';
import { useResilientImage } from '../lib/useResilientImage';

interface LogoHeaderProps {
  onOpenQr: () => void;
}

export const LogoHeader: React.FC<LogoHeaderProps> = ({ onOpenQr }) => {
  const [copied, setCopied] = React.useState(false);
  const {
    imgRef,
    currentSrc,
    isLoaded,
    handleLoad,
    handleError,
  } = useResilientImage({
    src: BRAND_LOGO_URL,
    fallbackSrc: BRAND_LOGO_FALLBACK_URL,
  });

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col items-center text-center pt-8 pb-6 px-4"
    >
      {/* Logo Container */}
      <div className="relative group cursor-pointer mb-6" onClick={handleCopyLink}>
        <div className="w-36 h-36 sm:w-44 sm:h-44 bg-white dark:bg-black border-2 border-black dark:border-white rounded-full p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:group-hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)] flex items-center justify-center overflow-hidden">
          <img
            ref={imgRef}
            src={currentSrc}
            alt="Drunk Ponies Logo"
            width={BRAND_LOGO_DIMENSIONS.width}
            height={BRAND_LOGO_DIMENSIONS.height}
            loading="lazy"
            decoding="async"
            onLoad={handleLoad}
            onError={handleError}
            className={`w-full h-full object-contain rounded-full filter contrast-125 grayscale dark:invert transition-opacity duration-300 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
        <div className="absolute -bottom-2 bg-black dark:bg-white text-white dark:text-black text-[10px] font-mono tracking-widest uppercase px-3 py-1 border border-black dark:border-white rounded-full font-bold shadow-sm">
          LABEL
        </div>
      </div>

      {/* Label Title */}
      <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tighter uppercase text-black dark:text-white mb-2">
        DRUNK PONIES
      </h1>

      <p className="text-xs sm:text-sm font-mono tracking-widest text-black/70 dark:text-white/75 uppercase max-w-sm mb-5">
        Official Socials & Music Links
      </p>

      {/* Quick Action Pills */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleCopyLink}
          id="copy-page-link-btn"
          className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider px-4 py-2 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Page</span>
            </>
          )}
        </button>

        <button
          onClick={onOpenQr}
          id="show-qr-code-btn"
          title="Show Scan QR Code"
          className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider px-3 py-2 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">QR Code</span>
        </button>
      </div>
    </motion.header>
  );
};
