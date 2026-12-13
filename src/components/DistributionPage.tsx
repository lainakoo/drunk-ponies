import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ChevronDown, ArrowRight, ExternalLink } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faAmazon,
  faApple,
  faDeezer,
  faMeta,
  faMixcloud,
  faPandora,
  faQq,
  faSoundcloud,
  faSpotify,
  faTidal,
  faTiktok,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { faCheck, faLink } from '@fortawesome/free-solid-svg-icons';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { PageMeta } from './PageMeta';
import { Breadcrumb } from './Breadcrumb';
import { SPINNING_LOGO_URL, scheduleIdlePreload } from '../lib/imageAssets';

const DISTRIBUTION_POINTS = [
  {
    number: '1',
    title: '90/10% royalty split',
    body: 'You get 90% and we get 10% for distribution and other matters.',
  },
  {
    number: '2',
    title: 'you keep the masters to your music, forever.',
    body: 'No matter how long you keep your music up with us, your masters are yours.',
  },
  {
    number: '3',
    title: 'annual contracts',
    body: 'The way it works with us is that your release starts with an initial one-year Rights Period. After the end of the initial Rights Period, the Rights Period will be extended 30 days on a monthly basis, with a mutual 60-day period of termination notice in writing. Now this agreement can be void if there is a legal issue or copyright issue with your release, where we have to re-issue it to remove the fraudulent track.',
  },
  {
    number: '4',
    title: 'no fulfillment contact',
    body: "unlike typical labels, where they require for you to fulfill a certain amount of releases or years before you can be released from your contract, we use release contracts, meaning you're not exclusive to us.",
  },
  {
    number: '5',
    title: "we're fully independent",
    body: 'we are not backed by a label/corporate distribution partner like warner music group or universal, and instead use a independent distribution partner to help us push forward your music. we will never sell ourselves to a corporate label or distributor.',
  },
];

interface DistributionPartner {
  name: string;
  icon: IconDefinition;
}

const PARTNERS_WITH_ICONS: DistributionPartner[] = [
  { name: 'Amazon', icon: faAmazon },
  { name: 'Apple Music', icon: faApple },
  { name: 'Deezer', icon: faDeezer },
  { name: 'Facebook/Instagram', icon: faMeta },
  { name: 'Mixcloud', icon: faMixcloud },
  { name: 'Pandora', icon: faPandora },
  { name: 'SoundCloud', icon: faSoundcloud },
  { name: 'Spotify', icon: faSpotify },
  { name: 'TIDAL', icon: faTidal },
  { name: 'Tencent', icon: faQq },
  { name: 'TikTok', icon: faTiktok },
  { name: 'YouTube / YouTube Music', icon: faYoutube },
];

const PARTNERS_WITHOUT_ICONS: string[] = [
  '7digital',
  'ACRCloud',
  'AMI Entertainment',
  'AWA',
  'Anghami',
  'Audible Magic - Fulfillment360',
  'Audible Magic - Rights360',
  'Audiomack',
  'Boomplay',
  'Curve',
  'Gracenote',
  'JOOX',
  'JioSaavn',
  'KKBOX',
  'Kuaishou',
  'NetEase',
  'Peloton',
  'QOBUZRX Music',
  'TouchTunes',
  'Trebel',
];

interface DistributionFaq {
  id: string;
  question: string;
  answer: string;
}

const DISTRIBUTION_FAQS: DistributionFaq[] = [
  {
    id: 'royalty-split',
    question: 'how does the 90/10% royalty split work?',
    answer:
      'you receive 90% of royalties from your distributed music, and drunk ponies receives 10% to cover distribution and other operational matters.',
  },
  {
    id: 'masters-ownership',
    question: 'who owns the masters and copyright to my music?',
    answer:
      'you keep the masters to your music forever. no matter how long your music remains live through drunk ponies, your masters stay yours, and you retain your underlying rights.',
  },
  {
    id: 'copyright-issues',
    question: 'what happens if there is a legal or copyright issue with a release?',
    answer:
      'you must hold all required rights and permissions for your release. if a legal or copyright issue arises where we have to re-issue a release to remove a fraudulent track, the contract protection can be voided.',
  },
  {
    id: 'annual-contracts',
    question: 'how long are distribution contracts and can i move my release?',
    answer:
      'each release starts with an initial one-year Rights Period. After the end of the initial Rights Period, the Rights Period will be extended 30 days on a monthly basis, with a mutual 60-day period of termination notice in writing.',
  },
  {
    id: 'exclusivity-fulfillment',
    question: 'is there a release quota or exclusivity requirement?',
    answer:
      "no. unlike typical labels with multi-release or multi-year fulfillment requirements, we use individual release contracts—so you're never locked into an exclusive deal with us.",
  },
];

const partnersGridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.025,
      delayChildren: 0.04,
    },
  },
};

const partnerItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const DistributionPage: React.FC = () => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [isPartnersOpen, setIsPartnersOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [copiedFaqId, setCopiedFaqId] = useState<string | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const cancelPreload = scheduleIdlePreload(SPINNING_LOGO_URL);

    const openFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (!rawHash) return;
      const normalizedId = rawHash.replace(/^faq-/, '');
      const matched = DISTRIBUTION_FAQS.find((faq) => faq.id === normalizedId);
      if (!matched) return;

      setOpenFaqId(matched.id);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`faq-${matched.id}`);
        if (el) {
          el.scrollIntoView({
            behavior: shouldReduceMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      });
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);

    return () => {
      cancelPreload();
      window.removeEventListener('hashchange', openFromHash);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [shouldReduceMotion]);

  const handleCopyFaqLink = async (faqId: string) => {
    const hash = `#faq-${faqId}`;
    const url = `${window.location.origin}${window.location.pathname}${hash}`;

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    window.history.replaceState(null, '', hash);
    setCopiedFaqId(faqId);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedFaqId((current) => (current === faqId ? null : current));
    }, 2000);
  };

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title="music distribution | drunk ponies"
        description="drunk ponies specializes in digital music distribution bringing your music to Spotify, Apple Music, YouTube Music, SoundCloud, and 30+ global platforms with a 90/10 royalty split and 100% artist-owned masters."
        canonicalPath="/distribution"
        schemaType="WebPage"
        breadcrumbs={[
          { name: 'home', path: '/' },
          { name: 'distribution', path: '/distribution' },
        ]}
        structuredData={{
          about: {
            '@type': 'Service',
            name: 'Digital Music Distribution',
            provider: {
              '@type': 'MusicGroup',
              name: 'Drunk Ponies',
              url: 'https://drunkponies.com/',
            },
            serviceType: 'Digital Music Distribution',
          },
        }}
      />
      <Header currentPath="/distribution" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterDistribution">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterDistribution)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-10 sm:pb-16 flex flex-col space-y-10 text-left"
      >
        <Breadcrumb />

        {/* Header Title & Intro */}
        <header className="border-b border-black dark:border-white pb-6 space-y-4">
          <span className="block text-xs text-neutral-600 dark:text-neutral-400 tracking-wide">
            digital music distribution
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            distribution
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-neutral-800 dark:text-neutral-200 max-w-2xl">
            drunk ponies specializes in digital music distribution bringing your music to Spotify, Apple Music, YouTube (Music), SoundCloud, and other stores for wherever your fans are.
          </p>
        </header>

        {/* Key Distribution Terms & Info */}
        <section aria-labelledby="distribution-info-heading" className="space-y-4">
          <h2
            id="distribution-info-heading"
            className="text-sm sm:text-base font-normal text-black dark:text-white"
          >
            here is some important information you&apos;ll want to know:
          </h2>

          <ol className="border border-black dark:border-white bg-white dark:bg-black divide-y divide-black/15 dark:divide-white/25 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            {DISTRIBUTION_POINTS.map((point) => (
              <li key={point.number} className="p-5 sm:p-6 space-y-2">
                <h3 className="text-sm sm:text-base font-normal text-black dark:text-white flex items-baseline gap-2.5">
                  <span className="font-mono tabular-nums text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 shrink-0">
                    {point.number}.
                  </span>
                  <span>{point.title}</span>
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 pl-0 sm:pl-6">
                  {point.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Apply Now Call To Action */}
        <section
          aria-label="apply for distribution"
          className="border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <p className="text-sm sm:text-base font-normal text-black dark:text-white">
            if you&apos;re interested please go apply now:
          </p>
          <a
            href="/apply"
            className="inline-flex items-center justify-center gap-2 border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white px-5 py-2.5 text-xs sm:text-sm font-normal whitespace-nowrap shrink-0 transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.35)] dark:shadow-[3px_3px_0px_0px_rgba(255,255,255,0.45)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-white"
          >
            <span>apply here</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </section>

        {/* Collapsible Partners List (Closed by Default) */}
        <section aria-label="distribution partners" className="space-y-4">
          <div className="border border-black dark:border-white bg-white dark:bg-black">
            <button
              type="button"
              onClick={() => setIsPartnersOpen((prev) => !prev)}
              aria-expanded={isPartnersOpen}
              aria-controls="distribution-partners-list"
              className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-xs sm:text-sm font-normal text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black dark:focus-visible:outline-white"
            >
              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span>full list of partners we distribute to:</span>
                <span className="text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                  ({PARTNERS_WITH_ICONS.length + PARTNERS_WITHOUT_ICONS.length} partners)
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  isPartnersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {isPartnersOpen && (
                <motion.div
                  id="distribution-partners-list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="border-t border-black/20 dark:border-white/25 px-5 py-5 space-y-5"
                >
                  <motion.ul
                    variants={shouldReduceMotion ? undefined : partnersGridVariants}
                    initial={shouldReduceMotion ? false : 'hidden'}
                    whileInView={shouldReduceMotion ? undefined : 'visible'}
                    viewport={{ once: true, amount: 0.1 }}
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200"
                  >
                    {PARTNERS_WITH_ICONS.map((partner) => (
                      <motion.li
                        key={partner.name}
                        variants={shouldReduceMotion ? undefined : partnerItemVariants}
                        className="flex items-center gap-3 px-3 py-2.5 border border-black/15 dark:border-white/25 bg-neutral-50/60 dark:bg-neutral-950 hover:border-black dark:hover:border-white transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="w-7 h-7 shrink-0 flex items-center justify-center border border-black/20 dark:border-white/30 bg-white dark:bg-black text-black dark:text-white"
                        >
                          <FontAwesomeIcon icon={partner.icon} className="w-3.5 h-3.5" />
                        </span>
                        <span className="leading-snug">{partner.name}</span>
                      </motion.li>
                    ))}
                  </motion.ul>

                  <div className="border-t border-black/15 dark:border-white/20 pt-5">
                    <motion.ul
                      variants={shouldReduceMotion ? undefined : partnersGridVariants}
                      initial={shouldReduceMotion ? false : 'hidden'}
                      whileInView={shouldReduceMotion ? undefined : 'visible'}
                      viewport={{ once: true, amount: 0.1 }}
                      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200"
                    >
                      {PARTNERS_WITHOUT_ICONS.map((partnerName) => (
                        <motion.li
                          key={partnerName}
                          variants={shouldReduceMotion ? undefined : partnerItemVariants}
                          className="flex items-center px-3 py-2.5 border border-black/15 dark:border-white/25 bg-neutral-50/60 dark:bg-neutral-950 hover:border-black dark:hover:border-white transition-colors"
                        >
                          <span className="leading-snug">{partnerName}</span>
                        </motion.li>
                      ))}
                    </motion.ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Optional Bandcamp & Subvert Note */}
          <p className="text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 pt-1">
            optionally your release can be posted to our{' '}
            <a
              href="https://drunkponies.bandcamp.com/music"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 underline underline-offset-4 text-black dark:text-white hover:opacity-60 transition-opacity"
            >
              <span>bandcamp</span>
              <ExternalLink className="w-3 h-3 inline" aria-hidden="true" />
            </a>{' '}
            or{' '}
            <a
              href="https://subvert.fm/drunkponies"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 underline underline-offset-4 text-black dark:text-white hover:opacity-60 transition-opacity"
            >
              <span>subvert</span>
              <ExternalLink className="w-3 h-3 inline" aria-hidden="true" />
            </a>{' '}
            page.
          </p>
        </section>

        {/* Frequently Asked Questions */}
        <section aria-labelledby="distribution-faq-heading" className="space-y-4 pt-2">
          <div className="border-b border-black dark:border-white pb-3 flex items-baseline justify-between gap-4">
            <h2
              id="distribution-faq-heading"
              className="text-lg sm:text-xl font-normal tracking-tight text-black dark:text-white"
            >
              frequently asked questions
            </h2>
            <span className="text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-400 shrink-0">
              {DISTRIBUTION_FAQS.length} topics
            </span>
          </div>

          <div className="border border-black dark:border-white bg-white dark:bg-black divide-y divide-black/15 dark:divide-white/25 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            {DISTRIBUTION_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              const isCopied = copiedFaqId === faq.id;
              return (
                <div key={faq.id} id={`faq-${faq.id}`} className="scroll-mt-24">
                  <div className="flex items-center justify-between gap-2 pr-3 sm:pr-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId((prev) => (prev === faq.id ? null : faq.id))}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      className="flex-1 min-w-0 px-5 py-4 flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-normal text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black dark:focus-visible:outline-white"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyFaqLink(faq.id)}
                      aria-label={isCopied ? `copied link to ${faq.question}` : `copy link to ${faq.question}`}
                      title={isCopied ? 'copied!' : `copy link to "${faq.question}"`}
                      className={`inline-flex items-center justify-center w-8 h-8 shrink-0 border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-white ${
                        isCopied
                          ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                          : 'border-black/30 dark:border-white/40 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black'
                      }`}
                    >
                      <FontAwesomeIcon
                        icon={isCopied ? faCheck : faLink}
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${faq.id}`}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="px-5 pb-4 pt-1 text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300"
                      >
                        {faq.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 pt-1">
            have another question about distribution?{' '}
            <button
              type="button"
              onClick={() => setIsEmailModalOpen(true)}
              className="underline underline-offset-4 text-black dark:text-white hover:opacity-60 transition-opacity cursor-pointer"
            >
              contact@drunkponies.com
            </button>
          </p>
        </section>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/distribution"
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
