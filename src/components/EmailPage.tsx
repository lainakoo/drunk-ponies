import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, ExternalLink, Mail, ArrowRight } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { PageMeta } from './PageMeta';
import { Breadcrumb } from './Breadcrumb';
import { SPINNING_LOGO_URL, scheduleIdlePreload } from '../lib/imageAssets';

const PRIMARY_EMAIL = 'contact@drunkponies.com';
const SUPPORT_EMAIL = 'support@drunkponies.com';

export const EmailPage: React.FC = () => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<'primary' | 'support' | null>(null);

  const currentPath =
    typeof window !== 'undefined'
      ? window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/email'
      : '/email';

  useEffect(() => {
    return scheduleIdlePreload(SPINNING_LOGO_URL);
  }, []);

  const handleCopy = async (address: string, target: 'primary' | 'support') => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((current) => (current === target ? null : current));
      }, 2000);
    } catch {
      // Clipboard write unavailable
    }
  };

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title="email & contact | drunk ponies"
        description="contact drunk ponies by email for general inquiries, press, licensing, and support."
        canonicalPath="/email"
        schemaType="ContactPage"
        breadcrumbs={[
          { name: 'home', path: '/' },
          { name: 'email', path: '/email' },
        ]}
      />
      <Header
        currentPath={currentPath}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
      />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterEmail">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterEmail)" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-2xl mx-auto px-5 sm:px-8 pt-6">
        <Breadcrumb />
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col justify-center space-y-6"
      >
        {/* Header */}
        <div className="border-b border-black dark:border-white pb-4 space-y-2 text-left">
          <div className="inline-block border border-black dark:border-white px-2 py-0.5 text-[11px] font-normal tracking-wide bg-black dark:bg-white text-white dark:text-black">
            contact
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            email us
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-normal">
            click the address below to compose an email in your mail app, or copy it to your clipboard.
          </p>
        </div>

        {/* Primary Email Card */}
        <section
          aria-label="general email contact"
          className="border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] space-y-4 text-left"
        >
          <a
            href={`mailto:${PRIMARY_EMAIL}`}
            className="group flex items-center justify-between gap-3 border border-black dark:border-white p-3.5 sm:p-4 bg-neutral-50 dark:bg-neutral-950 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 cursor-pointer"
          >
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-300 dark:group-hover:text-neutral-600 font-normal mb-0.5">
                general, press &amp; inquiries ↗
              </span>
              <span className="block text-sm sm:text-base font-normal normal-case text-black dark:text-white group-hover:text-white dark:group-hover:text-black truncate underline decoration-1 underline-offset-4">
                {PRIMARY_EMAIL}
              </span>
            </div>
            <div className="w-9 h-9 border border-black dark:border-white group-hover:border-white dark:group-hover:border-black bg-black dark:bg-white group-hover:bg-white dark:group-hover:bg-black text-white dark:text-black group-hover:text-black dark:group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </div>
          </a>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleCopy(PRIMARY_EMAIL, 'primary')}
              className="flex items-center justify-center gap-2 border border-black dark:border-white py-2.5 px-3 bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-200 text-xs font-normal cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              {copiedTarget === 'primary' ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>copy email</span>
                </>
              )}
            </button>

            <a
              href={`mailto:${PRIMARY_EMAIL}`}
              className="flex items-center justify-center gap-2 border border-black dark:border-white py-2.5 px-3 bg-black dark:bg-white text-white dark:text-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-all duration-200 text-xs font-normal cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,0.35)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.45)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>open mail app</span>
            </a>
          </div>
        </section>

        {/* Secondary Support & Quick Routing */}
        <section
          aria-label="other contact options"
          className="border border-black/25 dark:border-white/35 bg-neutral-50/70 dark:bg-neutral-950 p-4 sm:p-5 space-y-4 text-xs text-left"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-black/15 dark:border-white/20">
            <div className="space-y-0.5">
              <div className="text-black dark:text-white font-normal">portal &amp; account support</div>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-block normal-case underline underline-offset-4 text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(SUPPORT_EMAIL, 'support')}
              className="inline-flex items-center justify-center gap-1.5 border border-black/40 dark:border-white/45 px-2.5 py-1.5 bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer self-start sm:self-auto"
            >
              {copiedTarget === 'support' ? (
                <>
                  <Check className="w-3 h-3" aria-hidden="true" />
                  <span>copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>copy</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-neutral-700 dark:text-neutral-300">
            <span>looking to submit music or join the roster?</span>
            <a
              href="/apply"
              className="inline-flex items-center gap-1.5 underline underline-offset-4 text-black dark:text-white hover:opacity-60 transition-opacity"
            >
              <span>applications</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath={currentPath}
      />

      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email={PRIMARY_EMAIL}
      />

      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </div>
  );
};
