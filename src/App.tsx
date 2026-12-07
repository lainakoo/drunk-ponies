import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useScroll, useTransform } from 'motion/react';
import { EmailModal } from './components/EmailModal';
import { NewsletterModal } from './components/NewsletterModal';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { PortalPage } from './components/PortalPage';
import { DistributionPage } from './components/DistributionPage';
import { ShortLinksPage } from './components/ShortLinksPage';
import { EmailPage } from './components/EmailPage';
import { FeatureFmLegalPage } from './components/FeatureFmLegalPage';
import { PageMeta } from './components/PageMeta';
import { Breadcrumb } from './components/Breadcrumb';
import {
  SPINNING_LOGO_DIMENSIONS,
  SPINNING_LOGO_FALLBACK_URL,
  SPINNING_LOGO_URL,
  scheduleIdlePreload,
} from './lib/imageAssets';
import { useResilientImage } from './lib/useResilientImage';
import { ThemeToggleButton } from './lib/theme';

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

  '/discord': { url: 'https://discord.com/invite/ggwy7Y8EqJ', name: 'Discord' },
  '/dc': { url: 'https://discord.com/invite/ggwy7Y8EqJ', name: 'Discord' },

  '/store': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/shop': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/merch': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
};

const APPLY_PATHS = ['/apply', '/join', '/application', '/form', '/submissions', '/submit'];
const SUCCESS_PATHS = ['/success', '/submitted', '/thank-you', '/thanks', '/applied', '/submission-received', '/complete', '/done'];
const ABOUT_PATHS = ['/about', '/about-us'];
const TERMS_PATHS = ['/terms', '/terms-of-service', '/tos'];
const NEWSLETTER_PATHS = ['/newsletter', '/news'];
const PORTAL_PATHS = ['/portal', '/portals', '/login', '/logins', '/staff', '/artists'];
const DISTRIBUTION_PATHS = ['/distribution', '/distro', '/music-distribution'];
const EMAIL_PATHS = ['/email', '/contact', '/mail'];
const FEATUREFM_TERMS_PATHS = [
  '/featurefm/terms',
  '/featurefm/terms-of-service',
  '/featurefm/tos',
  '/featurefm-terms',
  '/featurefm-tos',
  '/feature-fm/terms',
  '/feature-fm/terms-of-service',
  '/feature-fm/tos',
  '/feature-fm-terms',
  '/feature-fm-tos',
  '/ffm/terms',
  '/ffm/tos',
  '/ffm-terms',
  '/ffm-tos',
];
const FEATUREFM_PRIVACY_PATHS = [
  '/featurefm/privacy',
  '/featurefm/privacy-policy',
  '/featurefm-privacy',
  '/featurefm-privacy-policy',
  '/feature-fm/privacy',
  '/feature-fm/privacy-policy',
  '/feature-fm-privacy',
  '/feature-fm-privacy-policy',
  '/ffm/privacy',
  '/ffm/privacy-policy',
  '/ffm-privacy',
];
const FEATUREFM_COMBINED_PATHS = [
  '/featurefm',
  '/featurefm/legal',
  '/feature-fm',
  '/feature-fm/legal',
  '/ffm',
  '/ffm/legal',
];

function SubmissionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-7 animate-pulse font-['Arial',sans-serif] lowercase select-none"
    >
      {/* Form Title & Subtitle Placeholder */}
      <div className="space-y-3 pb-2 border-b border-black/10 dark:border-white/25">
        <div className="h-4 w-28 bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-7 sm:h-8 w-60 sm:w-80 bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-3.5 w-full max-w-md bg-neutral-100 dark:bg-neutral-900" />
        <div className="h-3.5 w-4/5 max-w-sm bg-neutral-100 dark:bg-neutral-900" />
      </div>

      {/* Field 1: Name / Artist Handle */}
      <div className="space-y-2">
        <div className="h-3.5 w-32 bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-10 sm:h-11 w-full border border-black/10 dark:border-white/25 bg-neutral-50 dark:bg-neutral-950" />
      </div>

      {/* Field 2: Email / Contact */}
      <div className="space-y-2">
        <div className="h-3.5 w-40 bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-10 sm:h-11 w-full border border-black/10 dark:border-white/25 bg-neutral-50 dark:bg-neutral-950" />
      </div>

      {/* Field 3: Music / Portfolio Links */}
      <div className="space-y-2">
        <div className="h-3.5 w-48 bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-10 sm:h-11 w-full border border-black/10 dark:border-white/25 bg-neutral-50 dark:bg-neutral-950" />
      </div>

      {/* Field 4: Message / Description */}
      <div className="space-y-2">
        <div className="h-3.5 w-36 bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-24 w-full border border-black/10 dark:border-white/25 bg-neutral-50 dark:bg-neutral-950" />
      </div>

      {/* Submit Button Placeholder */}
      <div className="pt-2">
        <div className="h-10 w-32 border border-black/20 dark:border-white/40 bg-neutral-200 dark:bg-neutral-800" />
      </div>
    </div>
  );
}

function SubmissionsEmbed() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  useEffect(() => {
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
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black transition-colors duration-300">
      <PageMeta
        title="submissions & applications | drunk ponies"
        description="submit your music demos, creative portfolio, or collaboration application to drunk ponies independent music label and entertainment company."
        canonicalPath="/apply"
        schemaType="ContactPage"
        breadcrumbs={[
          { name: 'home', path: '/' },
          { name: 'applications', path: '/apply' },
        ]}
      />
      <Header currentPath="/apply" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />
      <div className="w-full max-w-3xl mx-auto px-5 sm:px-8 pt-6 pb-2">
        <Breadcrumb />
      </div>
      <main className="flex-1 w-full flex flex-col items-center justify-start min-h-[calc(100vh-180px)] py-2 sm:py-4 relative">
        {/* Subtle Skeleton Screen Animation */}
        {!isIframeLoaded && (
          <div className="absolute inset-0 z-10 w-full flex justify-center bg-white dark:bg-black transition-opacity duration-300">
            <SubmissionSkeleton />
          </div>
        )}

        <iframe
          data-tally-src="https://tally.so/r/jePPga?formEventsForwarding=1"
          src="https://tally.so/r/jePPga?formEventsForwarding=1"
          width="100%"
          height="100%"
          frameBorder="0"
          marginHeight={0}
          marginWidth={0}
          title="drunk ponies submission"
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
  const {
    imgRef,
    currentSrc,
    isLoaded,
    hasError,
    handleLoad,
    handleError,
  } = useResilientImage({
    src: SPINNING_LOGO_URL,
    fallbackSrc: SPINNING_LOGO_FALLBACK_URL,
  });

  return (
    <div
      className={`relative aspect-square ${
        rounded ? 'rounded-full overflow-hidden' : ''
      } flex items-center justify-center ${className}`}
    >
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-neutral-50/60 dark:bg-neutral-950/60">
          <div
            className={`w-1/5 h-1/5 ${
              rounded ? 'rounded-full' : 'rounded'
            } border-2 border-black/15 border-t-black dark:border-white/25 dark:border-t-white animate-spin`}
          />
        </div>
      )}
      {hasError ? (
        <div
          className={`w-full h-full ${
            rounded ? 'rounded-full' : ''
          } border border-black/20 dark:border-white/40 bg-neutral-50 dark:bg-black flex items-center justify-center text-xs text-neutral-500 dark:text-neutral-300`}
        >
          drunk ponies
        </div>
      ) : (
        <img
          ref={imgRef}
          src={currentSrc}
          alt="Drunk Ponies"
          width={SPINNING_LOGO_DIMENSIONS.width}
          height={SPINNING_LOGO_DIMENSIONS.height}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full ${
            rounded ? 'object-cover rounded-full' : 'object-contain'
          } transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}

function AboutPage() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title="about us | drunk ponies"
        description="drunk ponies is an independent music label and entertainment company founded in july 2026 to support independent music creators and influencers."
        canonicalPath="/about"
        schemaType="AboutPage"
        breadcrumbs={[
          { name: 'home', path: '/' },
          { name: 'about us', path: '/about' },
        ]}
      />
      <Header currentPath="/about" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay matching site aesthetic */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterAbout">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterAbout)" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-2xl mx-auto px-5 sm:px-8 pt-6">
        <Breadcrumb />
      </div>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col items-center justify-center text-center"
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
          className="text-sm sm:text-base md:text-lg leading-relaxed text-black dark:text-white max-w-xl mx-auto"
        >
          drunk ponies is an independent music label and entertainment company started in july of 2026. we aspire to help the aspiring independent music creators and social media influencers that require our work.
        </motion.p>

        {/* Stylized Section Separator */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center justify-center gap-3 w-40 my-8 text-black/30 dark:text-white/30"
          aria-hidden="true"
        >
          <span className="h-px bg-black/15 dark:bg-white/30 flex-1" />
          <span className="text-xs font-mono tracking-widest text-black/60 dark:text-white/70 select-none">--</span>
          <span className="h-px bg-black/15 dark:bg-white/30 flex-1" />
        </motion.div>

        {/* Prominently Separated Contact Section Box */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          aria-label="contact section"
          className="w-full max-w-lg border border-black dark:border-white p-6 sm:p-7 bg-white/90 dark:bg-black/95 backdrop-blur-xs flex flex-col items-center space-y-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] text-center"
        >
          <div className="inline-block border border-black dark:border-white px-2.5 py-0.5 text-[11px] font-normal tracking-wide bg-black dark:bg-white text-white dark:text-black">
            contact:
          </div>

          <p className="text-xs sm:text-sm md:text-base leading-relaxed text-black dark:text-white max-w-md">
            if you'd like to work with us, please reach out to us in our social media or email us at
          </p>

          {/* Interactive Direct Email Button */}
          <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              onClick={() => setIsEmailModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-black dark:border-white px-5 py-2.5 text-xs sm:text-sm font-normal text-black dark:text-white bg-white dark:bg-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
            >
              <span>contact@drunkponies.com</span>
              <span className="text-xs">↗</span>
            </button>
          </div>

          {/* Quick Social Reachout Links */}
          <div className="pt-3 border-t border-black/15 dark:border-white/25 w-full flex flex-col items-center gap-2">
            <span className="text-[11px] text-neutral-500 dark:text-neutral-300 font-normal">
              or connect via social media:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <a
                href="https://www.instagram.com/forthedrunkest"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 dark:border-white/60 hover:border-black dark:hover:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                instagram
              </a>
              <a
                href="https://twitter.com/drunkponies"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 dark:border-white/60 hover:border-black dark:hover:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                twitter
              </a>
              <a
                href="https://youtube.com/@drunkponies"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 dark:border-white/60 hover:border-black dark:hover:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                youtube
              </a>
              <a
                href="https://soundcloud.com/drunkponies"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 dark:border-white/60 hover:border-black dark:hover:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                soundcloud
              </a>
              <a
                href="https://drunkponies.bandcamp.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 dark:border-white/60 hover:border-black dark:hover:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                bandcamp
              </a>
              <a
                href="https://discord.com/invite/ggwy7Y8EqJ"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 border border-black/30 dark:border-white/60 hover:border-black dark:hover:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-y-0 active:shadow-none transition-all duration-150 cursor-pointer"
              >
                discord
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
    const cancelPreload = scheduleIdlePreload(SPINNING_LOGO_URL);
    const hash = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '';
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    }
    return cancelPreload;
  }, []);

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title="terms of service | drunk ponies"
        description="read the drunk ponies terms of service covering music submissions, creator rights, intellectual property, store purchases, and liability policies."
        canonicalPath="/terms"
        schemaType="WebPage"
        breadcrumbs={[
          { name: 'home', path: '/' },
          { name: 'terms of service', path: '/terms' },
        ]}
        structuredData={{
          about: {
            '@type': 'Thing',
            name: 'Terms of Service',
          },
          datePublished: '2026-07-01',
        }}
      />
      <Header currentPath="/terms" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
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
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-10 sm:pb-16 flex flex-col space-y-8"
      >
        <Breadcrumb />

        {/* Header Title */}
        <div className="border-b border-black dark:border-white pb-4 space-y-2">
          <div className="inline-block border border-black dark:border-white text-black dark:text-white px-2 py-0.5 text-[11px] font-normal tracking-wide">
            legal
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            terms of service
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 font-normal">
            effective date: july 2026 · drunk ponies
          </p>
        </div>

        {/* Terms Sections */}
        <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
          <section id="overview" className="space-y-2 scroll-mt-24">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
              1. overview & acceptance
            </h2>
            <p>
              welcome to drunk ponies ("drunk ponies", "we", "us", or "our"). by accessing or using our website, submissions portal, newsletter, online store, or any associated digital services, you agree to be bound by these terms of service and our applicable policies. if you do not agree to these terms, please do not use our website or services.
            </p>
          </section>

          <section id="submissions" className="space-y-2 scroll-mt-24">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
              2. music submissions & creator materials
            </h2>
            <p>
              when submitting music, audio tracks, stems, lyrics, artwork, press kits, or collaboration proposals via our submissions portal or direct communications:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-neutral-700 dark:text-neutral-300">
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

          <section id="ip" className="space-y-2 scroll-mt-24">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
              3. intellectual property rights
            </h2>
            <p>
              all content featured on this website—including but not limited to drunk ponies names, logos, animations, visual artwork, apparel designs, audio recordings, text, and graphics—is the property of drunk ponies or its respective artists and creators, protected by international copyright, trademark, and other intellectual property laws. you may not copy, reproduce, distribute, or create derivative works without prior written consent.
            </p>
          </section>

          <section id="newsletter-store" className="space-y-2 scroll-mt-24">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
              4. newsletter, store & communications
            </h2>
            <p>
              subscriptions to the drunk ponies newsletter are voluntary and can be discontinued at any time using the unsubscribe link provided in our emails. merchandise purchases made via our store are subject to product availability, accurate shipping and billing details provided by the purchaser, and applicable third-party fulfillment terms. for all merchandise inquiries, order support, store-specific terms, and privacy policies, please refer directly to the dedicated policy and support pages hosted on our store website.
            </p>
          </section>

          <section id="third-party" className="space-y-2 scroll-mt-24">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
              5. third-party services & links
            </h2>
            <p>
              our website contains links to external platforms and third-party services, including instagram, twitter/x, youtube, soundcloud, bandcamp, discord, and tally. drunk ponies does not own or control these external sites and is not responsible for their content, policies, or privacy practices.
            </p>
          </section>

          <section id="liability" className="space-y-2 scroll-mt-24">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
              6. limitation of liability & disclaimer
            </h2>
            <p>
              this website and its contents are provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied. in no event shall drunk ponies, for the drunkest, or its affiliates be liable for any indirect, incidental, punitive, or consequential damages resulting from your use of or inability to use this site.
            </p>
          </section>

          <section id="updates" className="space-y-2 scroll-mt-24">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
              7. updates to terms
            </h2>
            <p>
              we reserve the right to revise or update these terms of service at any time. changes are effective immediately upon posting to this page with an updated effective date.
            </p>
          </section>

          <section className="space-y-2 border-t border-black/15 dark:border-white/25 pt-4">
            <h2 className="text-sm sm:text-base font-normal text-black dark:text-white">
              contact us
            </h2>
            <p>
              for any questions or inquiries regarding these terms of service, please reach out to us at{' '}
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(true)}
                className="underline underline-offset-4 hover:opacity-50 transition-opacity cursor-pointer inline font-normal text-black dark:text-white"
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden font-['Arial',sans-serif] lowercase transition-colors duration-300"
    >
      <PageMeta
        title="submission received | drunk ponies"
        description="your application to drunk ponies has been received successfully. our label team reviews every artist and creator submission carefully."
        canonicalPath="/success"
        noindex={true}
        nofollow={false}
        schemaType="WebPage"
      />
      <div className="fixed top-4 right-4 z-40">
        <ThemeToggleButton />
      </div>

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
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
        className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 font-['Arial',sans-serif] lowercase text-black dark:text-white"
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
            className="inline-block text-xs sm:text-sm font-normal text-black dark:text-white border border-black dark:border-white px-4 py-2 bg-white dark:bg-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200"
          >
            ← back to home
          </a>
          <button
            type="button"
            onClick={() => setIsNewsletterModalOpen(true)}
            className="inline-block text-xs sm:text-sm font-normal text-black dark:text-white border border-black dark:border-white px-4 py-2 bg-white dark:bg-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 cursor-pointer"
          >
            newsletter
          </button>
          <a
            href="https://shop.drunkponies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs sm:text-sm font-normal text-black dark:text-white border border-black dark:border-white px-4 py-2 bg-white dark:bg-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200"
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
          <div className="inline-block border border-black dark:border-white text-black dark:text-white text-[11px] font-normal px-2.5 py-0.5 mb-1">
            submission received
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            thank you
          </h1>
          <p className="text-xs sm:text-sm font-normal text-black dark:text-neutral-200 leading-relaxed">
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

  if (rawPath && PORTAL_PATHS.includes(rawPath)) {
    return <PortalPage />;
  }

  if (rawPath && DISTRIBUTION_PATHS.includes(rawPath)) {
    return <DistributionPage />;
  }

  if (rawPath === '/links') {
    return <ShortLinksPage />;
  }

  if (rawPath && EMAIL_PATHS.includes(rawPath)) {
    return <EmailPage />;
  }

  if (rawPath && FEATUREFM_TERMS_PATHS.includes(rawPath)) {
    return <FeatureFmLegalPage mode="terms" currentPath={rawPath} />;
  }

  if (rawPath && FEATUREFM_PRIVACY_PATHS.includes(rawPath)) {
    return <FeatureFmLegalPage mode="privacy" currentPath={rawPath} />;
  }

  if (rawPath && FEATUREFM_COMBINED_PATHS.includes(rawPath)) {
    return <FeatureFmLegalPage mode="both" currentPath={rawPath} />;
  }

  useEffect(() => {
    if (
      rawPath &&
      rawPath !== '' &&
      !REDIRECT_MAP[rawPath] &&
      !APPLY_PATHS.includes(rawPath) &&
      !SUCCESS_PATHS.includes(rawPath) &&
      !ABOUT_PATHS.includes(rawPath) &&
      !TERMS_PATHS.includes(rawPath) &&
      !NEWSLETTER_PATHS.includes(rawPath) &&
      !PORTAL_PATHS.includes(rawPath) &&
      !DISTRIBUTION_PATHS.includes(rawPath) &&
      !EMAIL_PATHS.includes(rawPath) &&
      !FEATUREFM_TERMS_PATHS.includes(rawPath) &&
      !FEATUREFM_PRIVACY_PATHS.includes(rawPath) &&
      !FEATUREFM_COMBINED_PATHS.includes(rawPath)
    ) {
      setIs404(true);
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
      <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden font-['Arial',sans-serif] lowercase transition-colors duration-300">
        <PageMeta
          title="404 - page not found | drunk ponies"
          description="the requested page could not be found on drunk ponies. return to the main label homepage for store, newsletter, and creator applications."
          canonicalPath={typeof window !== 'undefined' ? window.location.pathname : '/404'}
          noindex={true}
          nofollow={true}
          schemaType="WebPage"
        />
        <div className="fixed top-4 right-4 z-40">
          <ThemeToggleButton />
        </div>

        {/* Subtle Grain / Zine Noise Texture Overlay */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <filter id="noiseFilter404">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter404)" />
          </svg>
        </div>

        <main className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 font-['Arial',sans-serif] lowercase text-black dark:text-white">
          {/* Back Button Link Above Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center w-full"
          >
            <a
              href="/"
              className="inline-block text-xs sm:text-sm font-normal text-black dark:text-white border border-black dark:border-white bg-white dark:bg-black px-4 py-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200"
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
            <h1 className="text-4xl sm:text-6xl font-normal text-black dark:text-white">
              404
            </h1>
            <p className="text-xs sm:text-sm font-normal text-black dark:text-neutral-300">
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
      className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col items-center selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-x-hidden font-['Arial',sans-serif] lowercase transition-colors duration-300"
    >
      <PageMeta
        title="drunk ponies | independent music label"
        description="official landing page for drunk ponies, an independent music label and entertainment company featuring merchandise, newsletter, and submissions."
        canonicalPath="/"
        schemaType="WebSite"
      />
      <Header currentPath="/" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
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
        className="relative z-10 w-full max-w-2xl mx-auto flex-1 flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 font-['Arial',sans-serif] lowercase text-black dark:text-white p-4 sm:p-12"
      >
        {/* Centered Circular Pony Logo with subtle in-place breathing animation on scroll (stays in place without moving) */}
        <motion.div
          style={{ scale: scrollScale }}
          className="pointer-events-auto select-none mx-auto shrink-0 will-change-transform"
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
