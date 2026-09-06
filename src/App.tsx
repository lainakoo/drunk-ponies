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

const REDIRECT_MAP: Record<string, { url: string; name: string }> = {
  '/twitter': { url: 'https://twitter.com/drunkponies', name: 'Twitter' },
  '/x': { url: 'https://twitter.com/drunkponies', name: 'Twitter' },

  '/instagram': { url: 'https://www.instagram.com/drunkponiesmg', name: 'Instagram' },
  '/ig': { url: 'https://www.instagram.com/drunkponiesmg', name: 'Instagram' },
  '/insta': { url: 'https://www.instagram.com/drunkponiesmg', name: 'Instagram' },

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

function SubmittedPage({ dx, dy }: { dx: any; dy: any }) {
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
    <div className="relative min-h-screen bg-white text-black flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white overflow-hidden">
      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterSuccess">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterSuccess)" />
        </svg>
      </div>

      <main className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8">
        {/* Navigation Action Buttons Above Logo */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 w-full"
        >
          <a
            href="/"
            className="inline-block text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            ← BACK TO HOME
          </a>
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            NEWSLETTER <FontAwesomeIcon icon={faNewspaper} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </a>
          <a
            href="https://shop.drunkponies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            STORE <FontAwesomeIcon icon={faShoppingCart} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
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
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3 max-w-xl mx-auto px-4"
        >
          <div className="inline-block bg-black text-white text-[10px] sm:text-xs font-mono uppercase tracking-[0.25em] font-bold px-3 py-1 mb-1">
            SUBMISSION RECEIVED
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tighter uppercase font-['Syne'] leading-tight">
            THANK YOU
          </h1>
          <p className="text-xs sm:text-sm md:text-base font-mono tracking-tight text-neutral-800 leading-relaxed">
            Your application has been successfully submitted. We review all submissions carefully and will reach out if it's a match.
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
          {SOCIALS.map((social) => (
            <motion.a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              title={social.name}
              aria-label={social.name}
              variants={{
                hidden: { opacity: 0, scale: 0.8, y: 8 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              className="text-black hover:opacity-50 transition-colors duration-200 p-2 focus:outline-none flex items-center justify-center"
            >
              {social.icon}
            </motion.a>
          ))}
        </motion.div>
      </main>
    </div>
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
    url: 'https://www.instagram.com/drunkponiesmg',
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
        title: 'Drunk Ponies',
        description: 'Official landing page for Drunk Ponies label with music, merch, newsletter, and submissions.',
        canonicalPath: '/',
        ogTitle: 'Drunk Ponies',
        ogDescription: 'Official landing page for Drunk Ponies label with music, merch, newsletter, and submissions.',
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
      <div className="relative min-h-screen bg-white text-black flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white overflow-hidden">
        {/* Subtle Grain / Zine Noise Texture Overlay */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <filter id="noiseFilter404">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter404)" />
          </svg>
        </div>

        <main className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center space-y-8 sm:space-y-10">
          {/* Back Button Link Above Logo */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center w-full"
          >
            <a
              href="/"
              className="inline-block text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              ← BACK TO HOME
            </a>
          </motion.div>

          {/* Large Centered Circular Logo/PFP (No border, matching home page physics) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ x: dx, y: dy }}
            className="w-[60vw] h-[60vw] max-w-[280px] max-h-[280px] sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-full overflow-hidden pointer-events-auto select-none mx-auto shrink-0"
          >
            <LogoImage className="w-full h-full" />
          </motion.div>

          {/* 404 Heading & Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-2"
          >
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter uppercase font-['Syne']">
              404
            </h1>
            <p className="text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black">
              PAGE NOT FOUND
            </p>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white text-black flex flex-col items-center justify-center p-4 sm:p-12 selection:bg-black selection:text-white overflow-hidden">
      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilter">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
      </div>

      <main className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center space-y-8 sm:space-y-12">
        {/* Action Links Above Logo */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 w-full"
        >
          <a
            href="/apply"
            className="inline-block text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            APPLY TO JOIN →
          </a>
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            NEWSLETTER <FontAwesomeIcon icon={faNewspaper} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </a>
          <a
            href="https://shop.drunkponies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            STORE <FontAwesomeIcon icon={faShoppingCart} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </a>
        </motion.div>

        {/* Large Centered Circular Logo/PFP (No border) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ x: dx, y: dy }}
          className="w-[78vw] h-[78vw] max-w-[384px] max-h-[384px] sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full overflow-hidden pointer-events-auto select-none mx-auto shrink-0"
        >
          <LogoImage className="w-full h-full" />
        </motion.div>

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
          {SOCIALS.map((social) => (
            <motion.a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              title={social.name}
              aria-label={social.name}
              variants={{
                hidden: { opacity: 0, scale: 0.8, y: 8 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              className="text-black hover:opacity-50 transition-colors duration-200 p-2 focus:outline-none flex items-center justify-center"
            >
              {social.icon}
            </motion.a>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
