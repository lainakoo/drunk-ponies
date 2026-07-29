import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTwitter,
  faInstagram,
  faSoundcloud,
  faBandcamp,
} from '@fortawesome/free-brands-svg-icons';
import { faEnvelope, faShoppingCart } from '@fortawesome/free-solid-svg-icons';
import { Analytics } from '@vercel/analytics/react';

const REDIRECT_MAP: Record<string, { url: string; name: string }> = {
  '/twitter': { url: 'https://twitter.com/drunkponies', name: 'Twitter' },
  '/x': { url: 'https://twitter.com/drunkponies', name: 'Twitter' },

  '/instagram': { url: 'https://www.instagram.com/drunkponiesmg', name: 'Instagram' },
  '/ig': { url: 'https://www.instagram.com/drunkponiesmg', name: 'Instagram' },
  '/insta': { url: 'https://www.instagram.com/drunkponiesmg', name: 'Instagram' },

  '/soundcloud': { url: 'https://soundcloud.com/drunkponies', name: 'SoundCloud' },
  '/sc': { url: 'https://soundcloud.com/drunkponies', name: 'SoundCloud' },

  '/bandcamp': { url: 'https://drunkponies.bandcamp.com', name: 'Bandcamp' },
  '/bc': { url: 'https://drunkponies.bandcamp.com', name: 'Bandcamp' },

  '/store': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/shop': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },
  '/merch': { url: 'https://shop.drunkponies.com', name: 'Merch Store' },

  '/apply': { url: 'https://forms.cloud.microsoft/r/ecq29PB0KM', name: 'Application' },
  '/join': { url: 'https://forms.cloud.microsoft/r/ecq29PB0KM', name: 'Application' },
  '/application': { url: 'https://forms.cloud.microsoft/r/ecq29PB0KM', name: 'Application' },
  '/form': { url: 'https://forms.cloud.microsoft/r/ecq29PB0KM', name: 'Application' },

  '/email': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
  '/contact': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
  '/mail': { url: 'mailto:contact@drunkponies.com', name: 'Email' },
};

const SOCIALS = [
  {
    name: 'Twitter',
    url: 'https://twitter.com/drunkponies',
    icon: <FontAwesomeIcon icon={faTwitter} className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16" />,
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/drunkponiesmg',
    icon: <FontAwesomeIcon icon={faInstagram} className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16" />,
  },
  {
    name: 'SoundCloud',
    url: 'https://soundcloud.com/drunkponies',
    icon: <FontAwesomeIcon icon={faSoundcloud} className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16" />,
  },
  {
    name: 'Bandcamp',
    url: 'https://drunkponies.bandcamp.com',
    icon: <FontAwesomeIcon icon={faBandcamp} className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16" />,
  },
  {
    name: 'Store',
    url: 'https://shop.drunkponies.com',
    icon: <FontAwesomeIcon icon={faShoppingCart} className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16" />,
  },
  {
    name: 'Email',
    url: 'mailto:contact@drunkponies.com',
    icon: <FontAwesomeIcon icon={faEnvelope} className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16" />,
  },
];

export default function App() {
  const [redirecting, setRedirecting] = useState<{ url: string; name: string } | null>(null);
  const [is404, setIs404] = useState<boolean>(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const dx = useSpring(mouseX, springConfig);
  const dy = useSpring(mouseY, springConfig);

  useEffect(() => {
    const rawPath = window.location.pathname.toLowerCase().replace(/\/+$/, '');
    if (rawPath && rawPath !== '') {
      const match = REDIRECT_MAP[rawPath];
      if (match) {
        setRedirecting(match);
        window.location.replace(match.url);
        return;
      } else {
        setIs404(true);
      }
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
  }, [mouseX, mouseY]);

  if (redirecting) {
    return (
      <div className="min-h-screen bg-white text-black flex flex-col items-center justify-center p-6 text-center font-mono">
        <p className="text-lg font-bold tracking-widest uppercase mb-4">
          Redirecting to {redirecting.name}...
        </p>
        <a
          href={redirecting.url}
          className="text-xs sm:text-sm underline hover:opacity-60 transition-opacity"
        >
          Click here if you are not redirected automatically
        </a>
      </div>
    );
  }

  if (is404) {
    return (
      <div className="relative min-h-screen bg-white text-black flex flex-col items-center justify-center p-6 text-center font-mono selection:bg-black selection:text-white overflow-hidden">
        {/* Subtle Grain Overlay */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.14] mix-blend-multiply">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <filter id="noiseFilter404">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter404)" />
          </svg>
        </div>

        <main className="relative z-10 flex flex-col items-center max-w-md space-y-6">
          <div className="w-32 h-32 rounded-full overflow-hidden bg-white select-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-2 border-black">
            <img
              src="/assets/images/drunk%20ponies%20spinning.gif"
              alt="Drunk Ponies"
              className="w-full h-full object-cover"
            />
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter uppercase">
            404
          </h1>

          <p className="text-sm sm:text-base text-gray-800 uppercase tracking-wider font-semibold">
            Page Not Found
          </p>

          <p className="text-xs text-gray-500 max-w-xs">
            The page you are looking for does not exist or has been moved.
          </p>

          <a
            href="/"
            className="inline-block text-xs sm:text-sm font-mono uppercase tracking-[0.2em] font-bold text-black border-2 border-black px-6 py-3 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none mt-4"
          >
            ← BACK TO HOME
          </a>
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
            href="https://forms.cloud.microsoft/r/ecq29PB0KM"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs sm:text-sm md:text-base font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] font-bold text-black border-2 border-black px-5 py-2.5 sm:px-6 hover:bg-black hover:text-white transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            APPLY TO JOIN →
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
          className="w-[78vw] h-[78vw] max-w-[384px] max-h-[384px] sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full overflow-hidden flex items-center justify-center bg-white pointer-events-auto select-none mx-auto shrink-0"
        >
          <img
            src="/assets/images/drunk%20ponies%20spinning.gif"
            alt="Drunk Ponies"
            className="w-full h-full object-cover"
          />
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
          className="flex items-center justify-center gap-5 sm:gap-10 md:gap-12 w-full flex-wrap"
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
      <Analytics />
    </div>
  );
}
