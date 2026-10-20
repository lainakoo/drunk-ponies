import React from 'react';
import { motion } from 'motion/react';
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

const getHoverAnimation = (index: number) => ({
  scale: 1.2,
  y: -4,
  rotate: index % 2 === 0 ? 8 : -8,
  transition: {
    type: 'spring',
    stiffness: 450,
    damping: 12,
    mass: 0.7,
  },
});

export const Footer: React.FC<FooterProps> = ({ onEmailClick, currentPath = '/' }) => {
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
        <a
          href="https://news.drunkponies.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-opacity hover:opacity-50"
        >
          newsletter
        </a>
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

      {/* Social Media Icons */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-1">
        {FOOTER_SOCIALS.map((social, index) =>
          social.name === 'Email' && onEmailClick ? (
            <motion.button
              key={social.name}
              type="button"
              id="footer-email-btn"
              onClick={onEmailClick}
              title="email us"
              aria-label="email us"
              whileHover={getHoverAnimation(index)}
              whileTap={{ scale: 0.92, y: 0, rotate: 0 }}
              className="text-black hover:opacity-50 transition-colors p-1.5 focus:outline-none flex items-center justify-center cursor-pointer origin-center"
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
              whileHover={getHoverAnimation(index)}
              whileTap={{ scale: 0.92, y: 0, rotate: 0 }}
              className="text-black hover:opacity-50 transition-colors p-1.5 focus:outline-none flex items-center justify-center origin-center"
            >
              {social.icon}
            </motion.a>
          )
        )}
      </div>

      {/* Copyright Information */}
      <p className="text-[11px] sm:text-xs text-neutral-600 font-normal text-center select-none pt-1">
        © 2026 drunk ponies / for the drunkest
      </p>
    </footer>
  );
};
