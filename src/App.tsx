import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTwitter,
  faInstagram,
  faSoundcloud,
  faBandcamp,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { faEnvelope, faShoppingCart, faNewspaper } from '@fortawesome/free-solid-svg-icons';
import { EmailModal } from './components/EmailModal';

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

  '/news': { url: 'https://news.drunkponies.com/', name: 'Newsletter' },
  '/newsletter': { url: 'https://news.drunkponies.com/', name: 'Newsletter' },

  '/store': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/shop': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/merch': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },

  '/email': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
  '/contact': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
  '/mail': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
};

const APPLY_PATHS = ['/apply', '/join', '/application', '/form', '/submissions', '/submit'];
const SUCCESS_PATHS = ['/success', '/submitted', '/thank-you', '/thanks', '/applied', '/submission-received', '/complete', '/done'];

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
  const imageUrl = `${baseUrl}/assets/images/drunk%20ponies%20spinning.gif`;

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

function SubmissionsEmbed() {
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
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full bg-white overflow-hidden">
      <iframe
        data-tally-src="https://tally.so/r/dWykAq?transparentBackground=1"
        src="https://tally.so/r/dWykAq?transparentBackground=1"
        width="100%"
        height="100%"
        frameBorder="0"
        marginHeight={0}
        marginWidth={0}
        title="drunk ponies submissions"
        className="absolute inset-0 w-full h-full border-0"
      />
    </div>
  );
}

const getSocialHoverAnimation = (index: number) => ({
  scale: 1.18,
  y: -6,
  rotate: index % 2 === 0 ? 7 : -7,
  transition: {
    type: 'spring',
    stiffness: 420,
    damping: 11,
    mass: 0.7,
  },
});

const SOCIAL_TAP_ANIMATION = {
  scale: 0.92,
  y: 0,
  rotate: 0,
  transition: {
    type: 'spring',
    stiffness: 500,
    damping: 18,
  },
};

function SubmittedPage({ dx, dy }: { dx: any; dy: any }) {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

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
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200"
          >
            newsletter
          </a>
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

        {/* Social Icons Row */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                delayChildren: 0.25,
                staggerChildren: 0.06,
              },
            },
          }}
          className="grid grid-cols-4 sm:grid-cols-8 gap-3 sm:gap-6 md:gap-8 w-full max-w-xs sm:max-w-2xl md:max-w-4xl mx-auto place-items-center justify-center pt-2"
        >
          {SOCIALS.map((social, index) =>
            social.name === 'Email' ? (
              <motion.button
                key={social.name}
                type="button"
                id="submitted-email-btn"
                onClick={() => setIsEmailModalOpen(true)}
                title="email us"
                aria-label="email us"
                variants={{
                  hidden: { opacity: 0, scale: 0.8, y: 8 },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                whileHover={getSocialHoverAnimation(index)}
                whileTap={SOCIAL_TAP_ANIMATION}
                className="text-black hover:opacity-50 transition-colors duration-200 p-2 focus:outline-none flex items-center justify-center cursor-pointer origin-center"
              >
                {social.icon}
              </motion.button>
            ) : (
              <motion.a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                title={social.name.toLowerCase()}
                aria-label={social.name.toLowerCase()}
                variants={{
                  hidden: { opacity: 0, scale: 0.8, y: 8 },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                whileHover={getSocialHoverAnimation(index)}
                whileTap={SOCIAL_TAP_ANIMATION}
                className="text-black hover:opacity-50 transition-colors duration-200 p-2 focus:outline-none flex items-center justify-center origin-center"
              >
                {social.icon}
              </motion.a>
            )
          )}
        </motion.div>
      </motion.main>

      {/* Email Modal Popup */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />
    </motion.div>
  );
}

const SOCIALS = [
  {
    name: 'Twitter',
    url: 'https://twitter.com/drunkponies',
    icon: <FontAwesomeIcon icon={faTwitter} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/forthedrunkest',
    icon: <FontAwesomeIcon icon={faInstagram} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
  {
    name: 'YouTube',
    url: 'https://youtube.com/@drunkponies',
    icon: <FontAwesomeIcon icon={faYoutube} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
  {
    name: 'SoundCloud',
    url: 'https://soundcloud.com/drunkponies',
    icon: <FontAwesomeIcon icon={faSoundcloud} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
  {
    name: 'Bandcamp',
    url: 'https://drunkponies.bandcamp.com',
    icon: <FontAwesomeIcon icon={faBandcamp} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
  {
    name: 'Newsletter',
    url: 'https://news.drunkponies.com/',
    icon: <FontAwesomeIcon icon={faNewspaper} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
  {
    name: 'Store',
    url: 'https://shop.drunkponies.com',
    icon: <FontAwesomeIcon icon={faShoppingCart} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
  {
    name: 'Email',
    url: 'mailto:contact@drunkponies.com',
    icon: <FontAwesomeIcon icon={faEnvelope} className="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />,
  },
];

function LogoImage({ className = "" }: { className?: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setIsLoaded(true);
    }
  }, []);

  return (
    <div className={`relative rounded-full overflow-hidden flex items-center justify-center ${className}`}>
      {/* Spinner loader before image loads */}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1/4 h-1/4 rounded-full border-2 border-black/20 border-t-black animate-spin" />
        </div>
      )}
      <img
        ref={imgRef}
        src="/assets/images/drunk%20ponies%20spinning.gif"
        alt="Drunk Ponies"
        onLoad={() => setIsLoaded(true)}
        onError={() => setIsLoaded(true)}
        className={`w-full h-full object-cover rounded-full transition-opacity duration-500 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export default function App() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState<boolean>(false);
  const [is404, setIs404] = useState<boolean>(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const dx = useSpring(mouseX, springConfig);
  const dy = useSpring(mouseY, springConfig);

  // Instant redirect check before React render loop
  const rawPath = typeof window !== 'undefined' ? window.location.pathname.toLowerCase().replace(/\/+$/, '') : '';
  if (rawPath && rawPath !== '') {
    const match = REDIRECT_MAP[rawPath];
    if (match) {
      window.location.replace(match.url);
      return null;
    }
  }

  if (rawPath && APPLY_PATHS.includes(rawPath)) {
    return <SubmissionsEmbed />;
  }

  if (rawPath && SUCCESS_PATHS.includes(rawPath)) {
    return <SubmittedPage dx={dx} dy={dy} />;
  }

  useEffect(() => {
    if (rawPath && rawPath !== '' && !REDIRECT_MAP[rawPath] && !APPLY_PATHS.includes(rawPath) && !SUCCESS_PATHS.includes(rawPath)) {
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
        description: 'new design work in progress, check back later!',
        canonicalPath: '/',
        ogTitle: 'drunk ponies',
        ogDescription: 'new design work in progress, check back later!',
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
      className="relative min-h-screen bg-white text-black flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white overflow-hidden font-['Arial',sans-serif] lowercase"
    >
      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply">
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
        className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8 font-['Arial',sans-serif] lowercase text-black"
      >
        {/* Action Links Above Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 w-full"
        >
          <a
            href="/apply"
            className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200"
          >
            applications
          </a>
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200"
          >
            newsletter
          </a>
          <a
            href="https://shop.drunkponies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs sm:text-sm font-normal text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-all duration-200"
          >
            store
          </a>
        </motion.div>

        {/* Large Centered Circular Logo/PFP (No border) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ x: dx, y: dy }}
          className="w-[65vw] h-[65vw] max-w-[320px] max-h-[320px] sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-full overflow-hidden pointer-events-auto select-none mx-auto shrink-0"
        >
          <LogoImage className="w-full h-full" />
        </motion.div>

        {/* Work in progress placeholder text */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="text-sm sm:text-base md:text-lg font-normal text-black max-w-md mx-auto px-4 leading-relaxed"
        >
          new design work in progress, check back later!
        </motion.p>

        {/* Larger Social Icons Row */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                delayChildren: 0.2,
                staggerChildren: 0.08,
              },
            },
          }}
          className="grid grid-cols-4 sm:grid-cols-8 gap-3 sm:gap-6 md:gap-8 w-full max-w-xs sm:max-w-2xl md:max-w-4xl mx-auto place-items-center justify-center"
        >
          {SOCIALS.map((social, index) =>
            social.name === 'Email' ? (
              <motion.button
                key={social.name}
                type="button"
                id="home-email-btn"
                onClick={() => setIsEmailModalOpen(true)}
                title="email us"
                aria-label="email us"
                variants={{
                  hidden: { opacity: 0, scale: 0.8, y: 8 },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                whileHover={getSocialHoverAnimation(index)}
                whileTap={SOCIAL_TAP_ANIMATION}
                className="text-black hover:opacity-50 transition-colors duration-200 p-2 focus:outline-none flex items-center justify-center cursor-pointer origin-center"
              >
                {social.icon}
              </motion.button>
            ) : (
              <motion.a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                title={social.name.toLowerCase()}
                aria-label={social.name.toLowerCase()}
                variants={{
                  hidden: { opacity: 0, scale: 0.8, y: 8 },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                whileHover={getSocialHoverAnimation(index)}
                whileTap={SOCIAL_TAP_ANIMATION}
                className="text-black hover:opacity-50 transition-colors duration-200 p-2 focus:outline-none flex items-center justify-center origin-center"
              >
                {social.icon}
              </motion.a>
            )
          )}
        </motion.div>
      </motion.main>

      {/* Email Modal Popup */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />
    </motion.div>
  );
}
