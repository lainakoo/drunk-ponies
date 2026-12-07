import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, useSpring, MotionValue, AnimatePresence } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTwitter,
  faInstagram,
  faSoundcloud,
  faBandcamp,
  faYoutube,
  faDiscord,
} from '@fortawesome/free-brands-svg-icons';
import { faEnvelope, faShoppingCart, faNewspaper } from '@fortawesome/free-solid-svg-icons';

interface FooterProps {
  onEmailClick?: () => void;
  onNewsletterClick?: () => void;
  currentPath?: string;
  className?: string;
  style?: React.CSSProperties;
}

const FOOTER_SOCIALS = [
  {
    name: 'Twitter',
    url: 'https://twitter.com/drunkponies',
    icon: <FontAwesomeIcon icon={faTwitter} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/forthedrunkest',
    icon: <FontAwesomeIcon icon={faInstagram} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'YouTube',
    url: 'https://youtube.com/@drunkponies',
    icon: <FontAwesomeIcon icon={faYoutube} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'SoundCloud',
    url: 'https://soundcloud.com/drunkponies',
    icon: <FontAwesomeIcon icon={faSoundcloud} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'Bandcamp',
    url: 'https://drunkponies.bandcamp.com',
    icon: <FontAwesomeIcon icon={faBandcamp} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'Discord',
    url: 'https://discord.com/invite/ggwy7Y8EqJ',
    icon: <FontAwesomeIcon icon={faDiscord} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'Newsletter',
    url: 'https://news.drunkponies.com/',
    icon: <FontAwesomeIcon icon={faNewspaper} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'Store',
    url: 'https://shop.drunkponies.com',
    icon: <FontAwesomeIcon icon={faShoppingCart} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
  {
    name: 'Email',
    url: 'mailto:contact@drunkponies.com',
    icon: <FontAwesomeIcon icon={faEnvelope} className="w-5 h-5 sm:w-6 sm:h-6" />,
  },
];

interface DockItemProps {
  social: (typeof FOOTER_SOCIALS)[number];
  mouseX: MotionValue<number>;
  onEmailClick?: () => void;
  onNewsletterClick?: () => void;
}

const DockItem: React.FC<DockItemProps> = ({
  social,
  mouseX,
  onEmailClick,
  onNewsletterClick,
}) => {
  const itemRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = itemRef.current?.getBoundingClientRect();
    if (!bounds || val === Infinity) return 999;
    const center = bounds.left + bounds.width / 2;
    return Math.abs(val - center);
  });

  // macOS dock magnification curve: peak at center, smoothly tapering off across neighbors
  const scaleRaw = useTransform(distance, [0, 50, 100, 160], [1.65, 1.35, 1.12, 1.0]);
  const yRaw = useTransform(distance, [0, 50, 100, 160], [-10, -5, -2, 0]);

  const scale = useSpring(scaleRaw, { mass: 0.1, stiffness: 380, damping: 20 });
  const y = useSpring(yRaw, { mass: 0.1, stiffness: 380, damping: 20 });

  const commonProps = {
    style: { scale, y },
    whileTap: { scale: 0.9, y: 1 },
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
    onFocus: () => setIsHovered(true),
    onBlur: () => setIsHovered(false),
    className:
      'relative text-black dark:text-white transition-colors p-1.5 focus:outline-none flex flex-col items-center justify-center origin-bottom cursor-pointer select-none group',
  };

  return (
    <div ref={itemRef} className="relative flex items-end justify-center">
      {/* Floating brutalist tooltip with smooth spring entry */}
      <AnimatePresence>
        {isHovered && (
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.85 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -top-7 left-1/2 -translate-x-1/2 pointer-events-none z-40 bg-black dark:bg-white text-white dark:text-black text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black dark:border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.35)] select-none"
          >
            {social.name.toLowerCase()}
          </motion.span>
        )}
      </AnimatePresence>

      {social.name === 'Email' && onEmailClick ? (
        <motion.button
          type="button"
          id="footer-email-btn"
          onClick={onEmailClick}
          title="email us"
          aria-label="email us"
          {...commonProps}
        >
          <span className="transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-translate-y-0.5 group-hover:rotate-[-2deg] flex items-center justify-center">
            {social.icon}
          </span>
          <span
            className={`w-1 h-1 rounded-full bg-black dark:bg-white transition-all duration-200 mt-0.5 ${
              isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
            }`}
          />
        </motion.button>
      ) : social.name === 'Newsletter' && onNewsletterClick ? (
        <motion.button
          type="button"
          id="footer-newsletter-btn"
          onClick={onNewsletterClick}
          title="newsletter"
          aria-label="newsletter"
          {...commonProps}
        >
          <span className="transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-translate-y-0.5 group-hover:rotate-[-2deg] flex items-center justify-center">
            {social.icon}
          </span>
          <span
            className={`w-1 h-1 rounded-full bg-black dark:bg-white transition-all duration-200 mt-0.5 ${
              isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
            }`}
          />
        </motion.button>
      ) : (
        <motion.a
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          title={social.name.toLowerCase()}
          aria-label={social.name.toLowerCase()}
          {...commonProps}
        >
          <span className="transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-translate-y-0.5 group-hover:rotate-[-2deg] flex items-center justify-center">
            {social.icon}
          </span>
          <span
            className={`w-1 h-1 rounded-full bg-black dark:bg-white transition-all duration-200 mt-0.5 ${
              isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
            }`}
          />
        </motion.a>
      )}
    </div>
  );
};

export const Footer: React.FC<FooterProps> = ({
  onEmailClick,
  onNewsletterClick,
  currentPath = '/',
  className = '',
  style,
}) => {
  const mouseX = useMotionValue(Infinity);

  return (
    <footer
      style={style}
      className={`w-full border-t border-black/15 dark:border-white/25 py-8 px-4 sm:px-8 mt-auto flex flex-col items-center justify-center space-y-6 text-center font-['Arial',sans-serif] lowercase text-black dark:text-white z-30 transition-colors duration-300 ${className}`}
    >
      {/* All Available Website Links */}
      <nav
        aria-label="Footer navigation"
        className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-8 gap-y-2 text-xs sm:text-sm font-normal text-black dark:text-white"
      >
        <a
          href="/"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/' ? 'underline underline-offset-4' : ''
          }`}
        >
          home
        </a>
        <a
          href="/apply"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/apply' ? 'underline underline-offset-4' : ''
          }`}
        >
          applications
        </a>
        <a
          href="/distribution"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/distribution' ? 'underline underline-offset-4' : ''
          }`}
        >
          distribution
        </a>
        {onNewsletterClick ? (
          <button
            type="button"
            onClick={onNewsletterClick}
            className="transition-opacity hover:opacity-50 cursor-pointer"
          >
            newsletter
          </button>
        ) : (
          <a
            href="https://news.drunkponies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-opacity hover:opacity-50"
          >
            newsletter
          </a>
        )}
        <a
          href="https://shop.drunkponies.com"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-opacity hover:opacity-50"
        >
          store
        </a>
        <a
          href="/about"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/about' || currentPath === '/about-us' ? 'underline underline-offset-4' : ''
          }`}
        >
          about us
        </a>
        <a
          href="/terms"
          className={`transition-opacity hover:opacity-50 ${
            currentPath === '/terms' || currentPath === '/terms-of-service' ? 'underline underline-offset-4' : ''
          }`}
        >
          terms of service
        </a>
        {onEmailClick ? (
          <button
            type="button"
            onClick={onEmailClick}
            className="transition-opacity hover:opacity-50 cursor-pointer text-xs sm:text-sm"
          >
            contact
          </button>
        ) : (
          <a href="mailto:contact@drunkponies.com" className="transition-opacity hover:opacity-50">
            contact
          </a>
        )}
      </nav>

      {/* Social Media Icons - macOS Dock Style Wave Magnification */}
      <div
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="flex flex-wrap items-end justify-center gap-3 sm:gap-5 pt-3 pb-1 min-h-[52px]"
      >
        {FOOTER_SOCIALS.map((social) => (
          <DockItem
            key={social.name}
            social={social}
            mouseX={mouseX}
            onEmailClick={onEmailClick}
            onNewsletterClick={onNewsletterClick}
          />
        ))}
      </div>

      {/* Copyright Information */}
      <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 font-normal text-center select-none pt-1">
        © 2026 drunk ponies / for the drunkest
      </p>
    </footer>
  );
};
