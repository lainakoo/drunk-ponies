import React, { useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring, MotionValue } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTwitter,
  faInstagram,
  faSoundcloud,
  faBandcamp,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { faEnvelope, faShoppingCart, faNewspaper } from '@fortawesome/free-solid-svg-icons';

interface FooterProps {
  onEmailClick?: () => void;
  onNewsletterClick?: () => void;
  currentPath?: string;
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
    whileTap: { scale: 0.92, y: 0 },
    className:
      'text-black hover:opacity-50 transition-colors p-1.5 focus:outline-none flex items-center justify-center origin-bottom cursor-pointer select-none',
  };

  return (
    <div ref={itemRef} className="flex items-end justify-center">
      {social.name === 'Email' && onEmailClick ? (
        <motion.button
          type="button"
          id="footer-email-btn"
          onClick={onEmailClick}
          title="email us"
          aria-label="email us"
          {...commonProps}
        >
          {social.icon}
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
          {social.icon}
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
          {social.icon}
        </motion.a>
      )}
    </div>
  );
}

export const Footer: React.FC<FooterProps> = ({ onEmailClick, onNewsletterClick, currentPath = '/' }) => {
  const mouseX = useMotionValue(Infinity);

  return (
    <footer className="w-full border-t border-black/10 py-8 px-4 sm:px-8 mt-auto flex flex-col items-center justify-center space-y-6 text-center font-['Arial',sans-serif] lowercase text-black z-30">
      {/* All Available Website Links */}
      <nav
        aria-label="Footer navigation"
        className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-8 gap-y-2 text-xs sm:text-sm font-normal text-black"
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
      <p className="text-[11px] sm:text-xs text-neutral-600 font-normal text-center select-none pt-1">
        © 2026 drunk ponies / for the drunkest
      </p>
    </footer>
  );
};
