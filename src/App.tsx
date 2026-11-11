import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useScroll, useTransform } from 'motion/react';
import { EmailModal } from './components/EmailModal';
import { NewsletterModal } from './components/NewsletterModal';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { DiscographyPage } from './components/DiscographyPage';
import { ReleaseDetailPage } from './components/ReleaseDetailPage';
import { DISCOGRAPHY_RELEASES } from './data/discography';
import {
  BIPOLAR_DELUXE_COVER_DIMENSIONS,
  BIPOLAR_DELUXE_COVER_URL,
  SPINNING_LOGO_DIMENSIONS,
  SPINNING_LOGO_URL,
  decodeImageElement,
  isImageDecoded,
  scheduleIdlePreload,
} from './lib/imageAssets';

const REDIRECT_MAP: Record<string, { url: string; name: string }> = {
  '/twitter': { url: 'https://twitter.com/drunkponies', name: 'Twitter' },
  '/x': { url: 'https://twitter.com/drunkponies', name: 'Twitter' },

  '/instagram': { url: 'https://www.instagram.com/forthedrunkest', name: 'Instagram' },
  '/ig': { url: 'https://www.instagram.com/forthedrunkest', name: 'Instagram' },
  '/insta': { url: 'https://www.instagram.com/forthedrunkest', name: 'Instagram' },

  '/youtube': { url: 'https://youtube.com/@drunkponies', name: 'YouTube' },
  '/yt': { url: 'https://youtube.com/@drunkponies', name: 'YouTube' },

  '/soundcloud': { url: 'https://soundcloud.com/drunkponies', name: 'SoundCloud' },
  '/sc': { url: 'https://soundcloud.com/drunkponies', name: 'SoundCloud' },

  '/bandcamp': { url: 'https://drunkponies.bandcamp.com', name: 'Bandcamp' },
  '/bc': { url: 'https://drunkponies.bandcamp.com', name: 'Bandcamp' },

  '/store': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/shop': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/merch': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },

  '/email': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
  '/contact': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
  '/mail': { url: 'mailto:contact@drunkponies.com', name: 'Email' },

  '/bipolardeluxe': { url: 'https://vyd.co/BipolarDeluxe', name: "lainako - bipolar deluxe presave" },
  '/bipolar': { url: 'https://vyd.co/BipolarDeluxe', name: "lainako - bipolar deluxe presave" },
  '/lainako': { url: 'https://vyd.co/BipolarDeluxe', name: "lainako - bipolar deluxe presave" },
  '/presave': { url: 'https://vyd.co/BipolarDeluxe', name: "lainako - bipolar deluxe presave" },
};

const APPLY_PATHS = ['/apply', '/join', '/application', '/form', '/submissions', '/submit'];
const SUCCESS_PATHS = ['/success', '/submitted', '/thank-you', '/thanks', '/applied', '/submission-received', '/complete', '/done'];
const ABOUT_PATHS = ['/about', '/about-us'];
const TERMS_PATHS = ['/terms', '/terms-of-service', '/tos'];
const NEWSLETTER_PATHS = ['/newsletter', '/news'];
const DISCOGRAPHY_PATHS = ['/discography', '/releases', '/catalog', '/music'];

interface PageSEOConfig {
  title: string;
  description: string;
  canonicalPath: string;
  ogTitle?: string;
  ogDescription?: string;
  noindex?: boolean;
}

function updatePageSEO({
  title,
  description,
  canonicalPath,
  ogTitle,
  ogDescription,
  noindex = false,
}: PageSEOConfig) {
  if (typeof document === 'undefined') return;

  document.title = title;

  const baseUrl = 'https://drunkponies.com';
  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${baseUrl}${cleanPath === '/' ? '/' : cleanPath}`;
  const imageUrl = SPINNING_LOGO_URL;

  const setMeta = (attr: string, value: string, content: string) => {
    let el = document.querySelector(`meta[${attr}="${value}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, value);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  const setLink = (rel: string, href: string) => {
    let el = document.querySelector(`link[rel="${rel}"]`);
    if (!el) {
      el = document.createElement('link');
      el.setAttribute(rel, rel);
      document.head.appendChild(el);
    }
    el.setAttribute('href', href);
  };

  setMeta('name', 'description', description);
  setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
  setLink('canonical', canonicalUrl);

  const displayOgTitle = ogTitle || title;
  const displayOgDescription = ogDescription || description;

  setMeta('property', 'og:title', displayOgTitle);
  setMeta('property', 'og:description', displayOgDescription);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:site_name', 'Drunk Ponies');
  setMeta('property', 'og:image', imageUrl);
  setMeta('property', 'og:image:secure_url', imageUrl);
  setMeta('property', 'og:image:alt', 'Drunk Ponies spinning logo');

  setMeta('name', 'twitter:title', displayOgTitle);
  setMeta('name', 'twitter:description', displayOgDescription);
  setMeta('name', 'twitter:url', canonicalUrl);
  setMeta('name', 'twitter:image', imageUrl);
  setMeta('name', 'twitter:image:alt', 'Drunk Ponies spinning logo');
}

function SubmissionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-7 animate-pulse font-['Arial',sans-serif] lowercase select-none"
    >
      {/* Form Title & Subtitle Placeholder */}
      <div className="space-y-3 pb-2 border-b border-black/10">
        <div className="h-4 w-28 bg-neutral-200" />
        <div className="h-7 sm:h-8 w-60 sm:w-80 bg-neutral-200" />
        <div className="h-3.5 w-full max-w-md bg-neutral-100" />
        <div className="h-3.5 w-4/5 max-w-sm bg-neutral-100" />
      </div>

      {/* Field 1: Name / Artist Handle */}
      <div className="space-y-2">
        <div className="h-3.5 w-32 bg-neutral-200" />
        <div className="h-10 sm:h-11 w-full border border-black/10 bg-neutral-50" />
      </div>

      {/* Field 2: Email / Contact */}
      <div className="space-y-2">
        <div className="h-3.5 w-40 bg-neutral-200" />
        <div className="h-10 sm:h-11 w-full border border-black/10 bg-neutral-50" />
      </div>

      {/* Field 3: Music / Portfolio Links */}
      <div className="space-y-2">
        <div className="h-3.5 w-48 bg-neutral-200" />
        <div className="h-10 sm:h-11 w-full border border-black/10 bg-neutral-50" />
      </div>

      {/* Field 4: Message / Description */}
      <div className="space-y-2">
        <div className="h-3.5 w-36 bg-neutral-200" />
        <div className="h-24 w-full border border-black/10 bg-neutral-50" />
      </div>

      {/* Submit Button Placeholder */}
      <div className="pt-2">
        <div className="h-10 w-32 border border-black/20 bg-neutral-200" />
      </div>
    </div>
  );
}

function SubmissionsEmbed() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  useEffect(() => {
    updatePageSEO({
      title: 'drunk ponies submissions',
      description: 'Submit your application to join drunk ponies. Official artist and collaborator submissions form.',
      canonicalPath: '/apply',
      ogTitle: 'drunk ponies submissions',
      ogDescription: 'Submit your application to join drunk ponies. Official artist and collaborator submissions form.',
    });

    const script = document.createElement('script');
    script.src = 'https://tally.so/widgets/embed.js';
    script.async = true;
    script.onload = () => {
      if ((window as any).Tally) {
        (window as any).Tally.loadEmbeds();
      }
    };
    document.head.appendChild(script);

    if ((window as any).Tally) {
      (window as any).Tally.loadEmbeds();
    }

    const timer = setTimeout(() => {
      setIsIframeLoaded(true);
    }, 3500);

    const cancelIdlePreload = scheduleIdlePreload(SPINNING_LOGO_URL);

    return () => {
      clearTimeout(timer);
      cancelIdlePreload();
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-black flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white">
      <Header currentPath="/apply" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />
      <main className="flex-1 w-full flex flex-col items-center justify-start min-h-[calc(100vh-180px)] py-2 sm:py-4 relative">
        {/* Subtle Skeleton Screen Animation */}
        {!isIframeLoaded && (
          <div className="absolute inset-0 z-10 w-full flex justify-center bg-white transition-opacity duration-300">
            <SubmissionSkeleton />
          </div>
        )}

        <iframe
          data-tally-src="https://tally.so/r/dWykAq?transparentBackground=1"
          src="https://tally.so/r/dWykAq?transparentBackground=1"
          width="100%"
          height="100%"
          frameBorder="0"
          marginHeight={0}
          marginWidth={0}
          title="drunk ponies submissions"
          onLoad={() => setIsIframeLoaded(true)}
          className={`w-full flex-1 min-h-[75vh] border-0 transition-opacity duration-500 ${
            isIframeLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </main>
      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/apply"
      />
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />
      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </div>
  );
}

function LogoImage({ className = "", rounded = true }: { className?: string; rounded?: boolean }) {
  const [isLoaded, setIsLoaded] = useState<boolean>(() => isImageDecoded(SPINNING_LOGO_URL));
  const [hasError, setHasError] = useState<boolean>(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0 && !isLoaded) {
      let active = true;
      decodeImageElement(img, SPINNING_LOGO_URL).then(() => {
        if (active) setIsLoaded(true);
      });
      return () => {
        active = false;
      };
    }
  }, [isLoaded]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    decodeImageElement(img, SPINNING_LOGO_URL).then(() => {
      setIsLoaded(true);
    });
  };

  return (
    <div
      className={`relative aspect-square ${
        rounded ? 'rounded-full overflow-hidden' : ''
      } flex items-center justify-center ${className}`}
    >
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-neutral-50/60">
          <div
            className={`w-1/5 h-1/5 ${
              rounded ? 'rounded-full' : 'rounded'
            } border-2 border-black/15 border-t-black animate-spin`}
          />
        </div>
      )}
      {hasError ? (
        <div
          className={`w-full h-full ${
            rounded ? 'rounded-full' : ''
          } border border-black/20 bg-neutral-50 flex items-center justify-center text-xs text-neutral-500`}
        >
          drunk ponies
        </div>
      ) : (
        <img
          ref={imgRef}
          src={SPINNING_LOGO_URL}
          alt="Drunk Ponies"
          width={SPINNING_LOGO_DIMENSIONS.width}
          height={SPINNING_LOGO_DIMENSIONS.height}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onLoad={handleLoad}
          onError={() => {
            setHasError(true);
            setIsLoaded(true);
          }}
          className={`w-full h-full ${
            rounded ? 'object-cover rounded-full' : 'object-contain'
          } transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}

function BipolarDeluxePromo() {
  const [isCoverLoaded, setIsCoverLoaded] = useState<boolean>(() =>
    isImageDecoded(BIPOLAR_DELUXE_COVER_URL)
  );
  const [hasCoverError, setHasCoverError] = useState<boolean>(false);
  const coverRef = React.useRef<HTMLImageElement>(null);

  // Target date: November 20, 2026 00:00:00 (target release)
  const targetTime = React.useMemo(() => new Date('2026-11-20T00:00:00').getTime(), []);

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    isReleased: boolean;
  }>(() => {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, isReleased: true };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    return { days, hours, minutes, isReleased: false };
  });

  useEffect(() => {
    const updateCountdown = () => {
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, isReleased: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      setTimeLeft({ days, hours, minutes, isReleased: false });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, [targetTime]);

  useEffect(() => {
    const img = coverRef.current;
    if (img && img.complete && img.naturalWidth > 0 && !isCoverLoaded) {
      let active = true;
      decodeImageElement(img, BIPOLAR_DELUXE_COVER_URL).then(() => {
        if (active) setIsCoverLoaded(true);
      });
      return () => {
        active = false;
      };
    }
  }, [isCoverLoaded]);

  const handleCoverLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    decodeImageElement(img, BIPOLAR_DELUXE_COVER_URL).then(() => {
      setIsCoverLoaded(true);
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      aria-label="lainako - bipolar (deluxe) release promo"
      className="w-full max-w-xl border border-black bg-white p-5 sm:p-7 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center flex flex-col items-center space-y-4"
    >
      {/* Editorial Kicker */}
      <div className="flex items-center gap-2 text-xs font-normal text-black">
        <span className="border border-black px-2 py-0.5 bg-black text-white text-[11px]">
          upcoming release
        </span>
        <span aria-hidden="true" className="text-black/40">/</span>
        <span className="text-neutral-600">november 20, 2026</span>
      </div>

      {/* Cover Art Container */}
      <div className="relative w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 border border-black bg-neutral-100 overflow-hidden shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
        {!isCoverLoaded && !hasCoverError && (
          <div className="absolute inset-0 bg-neutral-100 animate-pulse flex items-center justify-center">
            <span className="text-[11px] text-neutral-400">loading cover...</span>
          </div>
        )}
        {hasCoverError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center">
            <span className="text-xs font-bold text-black">lainako</span>
            <span className="text-[11px] text-neutral-600">bipolar (deluxe)</span>
          </div>
        ) : (
          <img
            ref={coverRef}
            src={BIPOLAR_DELUXE_COVER_URL}
            alt="lainako - bipolar (deluxe) cover art"
            width={BIPOLAR_DELUXE_COVER_DIMENSIONS.width}
            height={BIPOLAR_DELUXE_COVER_DIMENSIONS.height}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            onLoad={handleCoverLoad}
            onError={() => {
              setHasCoverError(true);
              setIsCoverLoaded(true);
            }}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              isCoverLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
      </div>

      {/* Title & Artist */}
      <div className="space-y-1">
        <p className="text-xs sm:text-sm font-normal text-neutral-600">
          lainako
        </p>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-normal tracking-tight text-black">
          bipolar (deluxe)
        </h2>
        <p className="text-xs sm:text-sm font-normal text-black pt-0.5">
          out november 20th, 2026
        </p>
      </div>

      {/* Dynamic Countdown Timer */}
      <div className="w-full max-w-sm border border-black/20 bg-neutral-50/70 p-3 flex flex-col items-center space-y-1.5 select-none">
        <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">
          {timeLeft.isReleased ? 'status' : 'countdown'}
        </span>
        {timeLeft.isReleased ? (
          <span className="text-sm font-normal text-black">available now</span>
        ) : (
          <div className="flex items-center justify-center gap-3 sm:gap-4 font-mono text-black">
            <div className="flex flex-col items-center min-w-[52px]">
              <span className="text-xl sm:text-2xl font-bold tabular-nums leading-none">
                {timeLeft.days}
              </span>
              <span className="text-[10px] text-neutral-500 lowercase">days</span>
            </div>
            <span className="text-lg text-black/30 pb-3" aria-hidden="true">:</span>
            <div className="flex flex-col items-center min-w-[52px]">
              <span className="text-xl sm:text-2xl font-bold tabular-nums leading-none">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-neutral-500 lowercase">hours</span>
            </div>
            <span className="text-lg text-black/30 pb-3" aria-hidden="true">:</span>
            <div className="flex flex-col items-center min-w-[52px]">
              <span className="text-xl sm:text-2xl font-bold tabular-nums leading-none">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-neutral-500 lowercase">mins</span>
            </div>
          </div>
        )}
      </div>

      {/* Presave CTA Button */}
      <div className="pt-1 w-full flex justify-center">
        <a
          href="https://vyd.co/BipolarDeluxe"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 border border-black px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm font-normal text-black bg-white hover:bg-black hover:text-white transition-all duration-200 whitespace-nowrap shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black cursor-pointer"
        >
          <span>presave bipolar (deluxe)</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </motion.section>
  );
}

function AboutPage() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  useEffect(() => {
    updatePageSEO({
      title: 'about us | drunk ponies',
      description: 'drunk ponies is an independent music label and entertainment company started in july of 2026. we aspire to help the aspiring independent music creators and social media influencers that require our work.',
      canonicalPath: '/about',
      ogTitle: 'about us | drunk ponies',
      ogDescription: 'drunk ponies is an independent music label and entertainment company started in july of 2026. we aspire to help the aspiring independent music creators and social media influencers that require our work.',
    });
  }, []);

  return (
    <div className="relative min-h-screen bg-white text-black flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white overflow-hidden">
      <Header currentPath="/about" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay matching site aesthetic */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterAbout">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterAbout)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-5 sm:px-8 py-10 sm:py-16 flex flex-col items-center justify-center text-center"
      >
        {/* Animated Brand Logo without circular border/mask */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 select-none mb-6 shrink-0 flex items-center justify-center"
        >
          <LogoImage className="w-full h-full" rounded={false} />
        </motion.div>

        {/* Company Bio Paragraph */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-sm sm:text-base md:text-lg leading-relaxed text-black max-w-xl mx-auto"
        >
          drunk ponies is an independent music label and entertainment company started in july of 2026. we aspire to help the aspiring independent music creators and social media influencers that require our work.
        </motion.p>

        {/* Stylized Section Separator */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center justify-center gap-3 w-40 my-8 text-black/30"
          aria-hidden="true"
        >
          <span className="h-px bg-black/15 flex-1" />
          <span className="text-xs font-mono tracking-widest text-black/60 select-none">--</span>
          <span className="h-px bg-black/15 flex-1" />
        </motion.div>

        {/* Prominently Separated Contact Section Box */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          aria-label="contact section"
          className="w-full max-w-lg border border-black p-6 sm:p-7 bg-white/90 backdrop-blur-xs flex flex-col items-center space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center"
        >
          <div className="inline-block border border-black px-2.5 py-0.5 text-[11px] font-normal tracking-wide bg-black text-white">
            contact:
          </div>

          <p className="text-xs sm:text-sm md:text-base leading-relaxed text-black max-w-md">
            if you'd like to work with us, please reach out to us in our social media or email us at
          </p>

          {/* Interactive Direct Email Button */}
          <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              onClick={() => setIsEmailModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-black px-5 py-2.5 text-xs sm:text-sm font-normal text-black bg-white hover:bg-black hover:text-white transition-all duration-200 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
            >
              <span>contact@drunkponies.com</span>
              <span className="text-xs">↗</span>
            </button>
          </div>

          {/* Quick Social Reachout Links */}
          <div className="pt-3 border-t border-black/10 w-full flex flex-col items-center gap-2">
            <span className="text-[11px] text-neutral-500 font-normal">
              or connect via social media:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <a
                href="https://www.instagram.com/forthedrunkest"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 hover:border-black bg-white hover:bg-black hover:text-white hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                instagram
              </a>
              <a
                href="https://twitter.com/drunkponies"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 hover:border-black bg-white hover:bg-black hover:text-white hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                twitter
              </a>
              <a
                href="https://youtube.com/@drunkponies"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 hover:border-black bg-white hover:bg-black hover:text-white hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                youtube
              </a>
              <a
                href="https://soundcloud.com/drunkponies"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 hover:border-black bg-white hover:bg-black hover:text-white hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                soundcloud
              </a>
              <a
                href="https://drunkponies.bandcamp.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 hover:border-black bg-white hover:bg-black hover:text-white hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                bandcamp
              </a>
            </div>
          </div>
        </motion.section>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/about"
      />
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />
      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </div>
  );
}

function TermsPage() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  useEffect(() => {
    updatePageSEO({
      title: 'terms of service | drunk ponies',
      description: 'terms of service for drunk ponies / for the drunkest. read our policies on music submissions, intellectual property, merchandise, and services.',
      canonicalPath: '/terms',
      ogTitle: 'terms of service | drunk ponies',
      ogDescription: 'terms of service for drunk ponies / for the drunkest. read our policies on music submissions, intellectual property, merchandise, and services.',
    });
    return scheduleIdlePreload(SPINNING_LOGO_URL);
  }, []);

  return (
    <div className="relative min-h-screen bg-white text-black flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white overflow-hidden">
      <Header currentPath="/terms" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterTerms">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterTerms)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16 flex flex-col space-y-8"
      >
        {/* Header Title */}
        <div className="border-b border-black pb-4 space-y-2">
          <div className="inline-block border border-black px-2 py-0.5 text-[11px] font-normal tracking-wide">
            legal
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight">
            terms of service
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal">
            effective date: july 2026 · drunk ponies
          </p>
        </div>

        {/* Terms Sections */}
        <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-neutral-800">
          <section className="space-y-2">
            <h2 className="text-sm sm:text-base font-normal text-black underline underline-offset-4">
              1. overview & acceptance
            </h2>
            <p>
              welcome to drunk ponies ("drunk ponies", "we", "us", or "our"). by accessing or using our website, submissions portal, newsletter, online store, or any associated digital services, you agree to be bound by these terms of service and our applicable policies. if you do not agree to these terms, please do not use our website or services.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm sm:text-base font-normal text-black underline underline-offset-4">
              2. music submissions & creator materials
            </h2>
            <p>
              when submitting music, audio tracks, stems, lyrics, artwork, press kits, or collaboration proposals via our submissions portal or direct communications:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-neutral-700">
              <li>
                you represent and warrant that you are the sole creator and copyright owner of the submitted materials, or have obtained all necessary licenses, releases, and permissions from all contributors and rights holders.
              </li>
              <li>
                submitting content does not transfer copyright ownership of your work to drunk ponies unless formally executed through a separate written recording, publishing, or distribution contract signed by both parties.
              </li>
              <li>
                you grant drunk ponies a non-exclusive, worldwide, royalty-free license to listen to, review, and evaluate your submitted materials for consideration.
              </li>
              <li>
                drunk ponies reserves the right to accept or decline any submission at its sole discretion without obligation to provide feedback.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm sm:text-base font-normal text-black underline underline-offset-4">
              3. intellectual property rights
            </h2>
            <p>
              all content featured on this website—including but not limited to drunk ponies names, logos, animations, visual artwork, apparel designs, audio recordings, text, and graphics—is the property of drunk ponies or its respective artists and creators, protected by international copyright, trademark, and other intellectual property laws. you may not copy, reproduce, distribute, or create derivative works without prior written consent.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm sm:text-base font-normal text-black underline underline-offset-4">
              4. newsletter, store & communications
            </h2>
            <p>
              subscriptions to the drunk ponies newsletter are voluntary and can be discontinued at any time using the unsubscribe link provided in our emails. merchandise purchases made via our store are subject to product availability, accurate shipping and billing details provided by the purchaser, and applicable third-party fulfillment terms. for all merchandise inquiries, order support, store-specific terms, and privacy policies, please refer directly to the dedicated policy and support pages hosted on our store website.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm sm:text-base font-normal text-black underline underline-offset-4">
              5. third-party services & links
            </h2>
            <p>
              our website contains links to external platforms and third-party services, including instagram, twitter/x, youtube, soundcloud, bandcamp, and tally. drunk ponies does not own or control these external sites and is not responsible for their content, policies, or privacy practices.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm sm:text-base font-normal text-black underline underline-offset-4">
              6. limitation of liability & disclaimer
            </h2>
            <p>
              this website and its contents are provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied. in no event shall drunk ponies, for the drunkest, or its affiliates be liable for any indirect, incidental, punitive, or consequential damages resulting from your use of or inability to use this site.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm sm:text-base font-normal text-black underline underline-offset-4">
              7. updates to terms
            </h2>
            <p>
              we reserve the right to revise or update these terms of service at any time. changes are effective immediately upon posting to this page with an updated effective date.
            </p>
          </section>

          <section className="space-y-2 border-t border-black/10 pt-4">
            <h2 className="text-sm sm:text-base font-normal text-black">
              contact us
            </h2>
            <p>
              for any questions or inquiries regarding these terms of service, please reach out to us at{' '}
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(true)}
                className="underline underline-offset-4 hover:opacity-50 transition-opacity cursor-pointer inline font-normal text-black"
              >
                contact@drunkponies.com
              </button>
              .
            </p>
          </section>
        </div>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/terms"
      />
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />
      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </div>
  );
}

function SubmittedPage({ dx, dy }: { dx: any; dy: any }) {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  useEffect(() => {
    updatePageSEO({
      title: 'drunk ponies - submission received',
      description: 'Your application to drunk ponies has been submitted successfully. We review all submissions carefully.',
      canonicalPath: '/success',
      ogTitle: 'drunk ponies - submission received',
      ogDescription: 'Your application to drunk ponies has been submitted successfully. We review all submissions carefully.',
      noindex: true,
    });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative min-h-screen bg-white text-black flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white overflow-hidden font-['Arial',sans-serif] lowercase"
    >
      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterSuccess">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterSuccess)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 font-['Arial',sans-serif] lowercase text-black"
      >
        {/* Navigation Action Buttons Above Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 w-full"
        >
          <a
            href="/"
            className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200"
          >
            ← back to home
          </a>
          <button
            type="button"
            onClick={() => setIsNewsletterModalOpen(true)}
            className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200 cursor-pointer"
          >
            newsletter
          </button>
          <a
            href="https://shop.drunkponies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200"
          >
            store
          </a>
        </motion.div>

        {/* Large Centered Circular Logo/PFP */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ x: dx, y: dy }}
          className="w-[50vw] h-[50vw] max-w-[240px] max-h-[240px] sm:w-60 sm:h-60 md:w-68 md:h-68 rounded-full overflow-hidden pointer-events-auto select-none mx-auto shrink-0"
        >
          <LogoImage className="w-full h-full" />
        </motion.div>

        {/* Success Message Header */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2 max-w-md mx-auto px-4"
        >
          <div className="inline-block border border-black text-black text-[11px] font-normal px-2.5 py-0.5 mb-1">
            submission received
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight">
            thank you
          </h1>
          <p className="text-xs sm:text-sm font-normal text-black leading-relaxed">
            your application has been successfully submitted. we review all submissions carefully and will reach out if it's a match.
          </p>
        </motion.div>
      </motion.main>

      {/* Footer */}
      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/success"
      />

      {/* Email Modal Popup */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />

      {/* Newsletter Modal Popup */}
      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </motion.div>
  );
}
export default function App() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState<boolean>(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState<boolean>(() => {
    const path = typeof window !== 'undefined' ? window.location.pathname.toLowerCase().replace(/\/+$/, '') : '';
    return NEWSLETTER_PATHS.includes(path);
  });
  const [is404, setIs404] = useState<boolean>(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const dx = useSpring(mouseX, springConfig);
  const dy = useSpring(mouseY, springConfig);

  // Subtle in-place animation responding to scroll without moving the pony's position
  const { scrollY } = useScroll();
  const rawScrollScale = useTransform(scrollY, [0, 300, 600], [1, 1.04, 1]);
  const scrollScale = useSpring(rawScrollScale, { damping: 25, stiffness: 180 });

  // Instant redirect check before React render loop
  const rawPath = typeof window !== 'undefined' ? window.location.pathname.toLowerCase().replace(/\/+$/, '') : '';
  if (rawPath && rawPath !== '') {
    const match = REDIRECT_MAP[rawPath];
    if (match) {
      window.location.replace(match.url);
      return null;
    }
  }

  // Dynamic Release Detail route handler: /release/:slug or /releases/:slug
  if (rawPath && (rawPath.startsWith('/release/') || rawPath.startsWith('/releases/'))) {
    const slug = rawPath.replace(/^\/releases?\//, '').replace(/\/+$/, '');
    const matchedRelease = DISCOGRAPHY_RELEASES.find(
      (r) => r.slug.toLowerCase() === slug || r.id.toLowerCase() === slug
    );
    if (matchedRelease) {
      return <ReleaseDetailPage release={matchedRelease} />;
    }
  }

  if (rawPath && DISCOGRAPHY_PATHS.includes(rawPath)) {
    return <DiscographyPage />;
  }

  if (rawPath && ABOUT_PATHS.includes(rawPath)) {
    return <AboutPage />;
  }

  if (rawPath && TERMS_PATHS.includes(rawPath)) {
    return <TermsPage />;
  }

  if (rawPath && APPLY_PATHS.includes(rawPath)) {
    return <SubmissionsEmbed />;
  }

  if (rawPath && SUCCESS_PATHS.includes(rawPath)) {
    return <SubmittedPage dx={dx} dy={dy} />;
  }

  useEffect(() => {
    const isMatchedReleaseRoute =
      (rawPath.startsWith('/release/') || rawPath.startsWith('/releases/')) &&
      DISCOGRAPHY_RELEASES.some((r) => {
        const slug = rawPath.replace(/^\/releases?\//, '').replace(/\/+$/, '');
        return r.slug.toLowerCase() === slug || r.id.toLowerCase() === slug;
      });

    if (
      rawPath &&
      rawPath !== '' &&
      !REDIRECT_MAP[rawPath] &&
      !APPLY_PATHS.includes(rawPath) &&
      !SUCCESS_PATHS.includes(rawPath) &&
      !ABOUT_PATHS.includes(rawPath) &&
      !TERMS_PATHS.includes(rawPath) &&
      !DISCOGRAPHY_PATHS.includes(rawPath) &&
      !NEWSLETTER_PATHS.includes(rawPath) &&
      !isMatchedReleaseRoute
    ) {
      setIs404(true);
      updatePageSEO({
        title: '404 - page not found | drunk ponies',
        description: 'The requested page could not be found on drunk ponies.',
        canonicalPath: window.location.pathname,
        ogTitle: '404 - page not found | drunk ponies',
        ogDescription: 'The requested page could not be found on drunk ponies.',
        noindex: true,
      });
    } else if (!rawPath || rawPath === '') {
      updatePageSEO({
        title: 'drunk ponies',
        description: "official label landing page. pre-save lainako's bipolar (deluxe) out november 20th, 2026.",
        canonicalPath: '/',
        ogTitle: 'drunk ponies',
        ogDescription: "official label landing page. pre-save lainako's bipolar (deluxe) out november 20th, 2026.",
      });
    }

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const offsetX = (e.clientX - innerWidth / 2) / (innerWidth / 2);
      const offsetY = (e.clientY - innerHeight / 2) / (innerHeight / 2);
      mouseX.set(offsetX * 18);
      mouseY.set(offsetY * 18);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, rawPath]);

  if (is404) {
    return (
      <div className="relative min-h-screen bg-white text-black flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white overflow-hidden font-['Arial',sans-serif] lowercase">
        {/* Subtle Grain / Zine Noise Texture Overlay */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <filter id="noiseFilter404">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter404)" />
          </svg>
        </div>

        <main className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 font-['Arial',sans-serif] lowercase text-black">
          {/* Back Button Link Above Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center w-full"
          >
            <a
              href="/"
              className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200"
            >
              ← back to home
            </a>
          </motion.div>

          {/* Large Centered Circular Logo/PFP */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ x: dx, y: dy }}
            className="w-[50vw] h-[50vw] max-w-[240px] max-h-[240px] sm:w-60 sm:h-60 md:w-68 md:h-68 rounded-full overflow-hidden pointer-events-auto select-none mx-auto shrink-0"
          >
            <LogoImage className="w-full h-full" />
          </motion.div>

          {/* 404 Heading & Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-1"
          >
            <h1 className="text-4xl sm:text-6xl font-normal">
              404
            </h1>
            <p className="text-xs sm:text-sm font-normal text-black">
              page not found
            </p>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative min-h-screen bg-white text-black flex flex-col items-center selection:bg-black selection:text-white overflow-x-hidden font-['Arial',sans-serif] lowercase"
    >
      <Header currentPath="/" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilter">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl mx-auto flex-1 flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 font-['Arial',sans-serif] lowercase text-black p-4 sm:p-12"
      >
        {/* Promo: lainako - bipolar (deluxe) release with countdown */}
        <BipolarDeluxePromo />

        {/* Centered Circular Pony Logo with subtle in-place breathing animation on scroll (stays in place without moving) */}
        <motion.div
          style={{ scale: scrollScale }}
          className="pointer-events-auto select-none mx-auto shrink-0 will-change-transform pt-2"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ x: dx, y: dy }}
            className="w-[44vw] h-[44vw] max-w-[200px] max-h-[200px] sm:w-52 sm:h-52 md:w-56 md:h-56 rounded-full overflow-hidden"
          >
            <LogoImage className="w-full h-full" />
          </motion.div>
        </motion.div>
      </motion.main>

      {/* Footer */}
      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/"
      />

      {/* Email Modal Popup */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />

      {/* Newsletter Modal Popup */}
      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </motion.div>
  );
}
