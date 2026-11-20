import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Mail, Disc, Link2 } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { SPINNING_LOGO_URL, scheduleIdlePreload } from '../lib/imageAssets';

interface PortalItem {
  id: string;
  title: string;
  description: string;
  url: string;
  buttonLabel: string;
  icon: React.ReactNode;
}

const PORTAL_LINKS: PortalItem[] = [
  {
    id: 'email',
    title: 'email login',
    description: 'access your @drunkponies.com inbox, calendar, and label communications via outlook web.',
    url: 'https://outlook.com/drunkponies.com',
    buttonLabel: 'open email portal',
    icon: <Mail className="w-4 h-4" />,
  },
  {
    id: 'distro',
    title: 'distro login',
    description: 'manage music distribution, upcoming release deliveries, catalog metadata, and streaming analytics.',
    url: 'https://web.labelcaster.com/signin',
    buttonLabel: 'open distro portal',
    icon: <Disc className="w-4 h-4" />,
  },
  {
    id: 'smart-urls',
    title: 'smart urls',
    description: 'submit requests to create or update release smart links, pre-save pages, and short urls.',
    url: 'https://forms.gle/1TJLSjMJrD7MKQAX7',
    buttonLabel: 'open smart urls form',
    icon: <Link2 className="w-4 h-4" />,
  },
];

export const PortalPage: React.FC = () => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  useEffect(() => {
    document.title = 'portal logins | drunk ponies';

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return scheduleIdlePreload(SPINNING_LOGO_URL);
  }, []);

  return (
    <div className="relative min-h-screen bg-white text-black flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white overflow-hidden">
      <Header currentPath="/portal" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterPortal">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterPortal)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16 flex flex-col justify-center space-y-8"
      >
        {/* Header Title */}
        <div className="border-b border-black pb-4 space-y-2 text-left">
          <div className="inline-block border border-black px-2 py-0.5 text-[11px] font-normal tracking-wide bg-black text-white">
            staff & artist access
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight">
            portal logins
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-normal">
            direct sign-in and tool links for drunk ponies staff and roster artists.
          </p>
        </div>

        {/* Portal Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {PORTAL_LINKS.map((portal, index) => (
            <motion.section
              key={portal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 * (index + 1), ease: [0.16, 1, 0.3, 1] }}
              aria-label={portal.title}
              className="border border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between space-y-5 text-left"
            >
              <div className="space-y-2.5">
                <div className="flex items-center">
                  <span className="inline-flex items-center justify-center w-8 h-8 border border-black bg-white text-black">
                    {portal.icon}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-normal tracking-tight text-black pt-1">
                  {portal.title}
                </h2>

                <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                  {portal.description}
                </p>
              </div>

              <div className="pt-2 border-t border-black/10">
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full border border-black bg-white hover:bg-black hover:text-white px-4 py-2.5 text-xs sm:text-sm font-normal text-black transition-all duration-200 shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                >
                  <span>{portal.buttonLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.section>
          ))}
        </div>

        {/* Support Footer Note */}
        <div className="border border-black/20 bg-neutral-50/70 p-4 text-xs text-neutral-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
          <span>need account provisioning or login help?</span>
          <button
            type="button"
            onClick={() => setIsEmailModalOpen(true)}
            className="underline underline-offset-4 text-black hover:opacity-50 transition-opacity cursor-pointer text-left sm:text-right font-normal"
          >
            contact@drunkponies.com
          </button>
        </div>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/portal"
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
