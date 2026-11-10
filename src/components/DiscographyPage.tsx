import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import {
  BIPOLAR_DELUXE_COVER_URL,
  BIPOLAR_DELUXE_COVER_DIMENSIONS,
} from '../lib/imageAssets';

export interface ReleaseItem {
  id: string;
  title: string;
  artist: string;
  type: 'album' | 'single' | 'ep' | 'deluxe';
  releaseDate: string;
  coverUrl: string;
  presaveUrl?: string;
  listenUrl?: string;
  status: 'upcoming' | 'released';
  description?: string;
}

export const DISCOGRAPHY_RELEASES: ReleaseItem[] = [
  {
    id: 'lainako-bipolar-deluxe',
    title: 'bipolar (deluxe)',
    artist: 'lainako',
    type: 'deluxe',
    releaseDate: 'november 20, 2026',
    coverUrl: BIPOLAR_DELUXE_COVER_URL,
    presaveUrl: 'https://vyd.co/BipolarDeluxe',
    status: 'upcoming',
    description: 'the deluxe edition featuring expanded tracks and unreleased recordings.',
  },
];

/**
 * DiscographyPage component.
 * Currently hidden / inaccessible from public routing and navigation,
 * prepared for future release rollout.
 */
export const DiscographyPage: React.FC = () => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-white text-black flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white overflow-hidden">
      <Header currentPath="/discography" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterDisco">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterDisco)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-16 flex flex-col items-center space-y-8"
      >
        {/* Header Title */}
        <div className="w-full border-b border-black pb-4 space-y-2 text-center">
          <div className="inline-block border border-black px-2 py-0.5 text-[11px] font-normal tracking-wide bg-black text-white">
            catalog
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight">
            discography
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal">
            official releases & discography · drunk ponies
          </p>
        </div>

        {/* Releases Grid */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-4">
          {DISCOGRAPHY_RELEASES.map((release) => (
            <div
              key={release.id}
              className="border border-black bg-white p-4 flex flex-col space-y-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <div className="aspect-square w-full border border-black bg-neutral-100 overflow-hidden">
                <img
                  src={release.coverUrl}
                  alt={`${release.artist} - ${release.title}`}
                  width={BIPOLAR_DELUXE_COVER_DIMENSIONS.width}
                  height={BIPOLAR_DELUXE_COVER_DIMENSIONS.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-neutral-500">
                  <span>{release.type}</span>
                  <span>{release.releaseDate}</span>
                </div>
                <h2 className="text-base font-normal text-black truncate">
                  {release.title}
                </h2>
                <p className="text-xs text-neutral-600 truncate">{release.artist}</p>
              </div>
              {release.presaveUrl && (
                <div className="pt-2 mt-auto">
                  <a
                    href={release.presaveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full border border-black px-3 py-1.5 text-xs text-black bg-white hover:bg-black hover:text-white transition-colors"
                  >
                    <span>presave</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/discography"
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
};
