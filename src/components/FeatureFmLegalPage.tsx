import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { PageMeta } from './PageMeta';
import { Breadcrumb } from './Breadcrumb';
import { SPINNING_LOGO_URL, scheduleIdlePreload } from '../lib/imageAssets';

export type FeatureFmLegalMode = 'terms' | 'privacy' | 'both';

interface FeatureFmLegalPageProps {
  mode: FeatureFmLegalMode;
  currentPath: string;
}

export const FeatureFmLegalPage: React.FC<FeatureFmLegalPageProps> = ({
  mode,
  currentPath,
}) => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  useEffect(() => {
    return scheduleIdlePreload(SPINNING_LOGO_URL);
  }, []);

  const isTerms = mode === 'terms';
  const isPrivacy = mode === 'privacy';
  const isBoth = mode === 'both';

  const pageTitle = isBoth
    ? 'feature.fm terms of service & privacy policy | drunk ponies'
    : isTerms
      ? 'feature.fm terms of service | drunk ponies'
      : 'feature.fm privacy policy | drunk ponies';

  const pageDescription = isBoth
    ? 'terms of service and privacy policy governing drunk ponies smart links, pre-save campaigns, and promotional pages hosted via feature.fm.'
    : isTerms
      ? 'terms of service governing drunk ponies smart links, pre-save campaigns, and release landing pages hosted via feature.fm.'
      : 'privacy policy explaining how fan data, streaming pre-save authorizations, cookies, and analytics are handled on drunk ponies feature.fm pages.';

  const heading = isBoth
    ? 'feature.fm terms & privacy policy'
    : isTerms
      ? 'feature.fm terms of service'
      : 'feature.fm privacy policy';

  const breadcrumbLabel = isBoth
    ? 'feature.fm legal'
    : isTerms
      ? 'feature.fm terms of service'
      : 'feature.fm privacy policy';

  const canonicalPath = isBoth
    ? '/featurefm'
    : isTerms
      ? '/featurefm/terms'
      : '/featurefm/privacy';

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title={pageTitle}
        description={pageDescription}
        canonicalPath={canonicalPath}
        noindex={true}
        nofollow={true}
        schemaType="WebPage"
        breadcrumbs={[
          { name: 'home', path: '/' },
          { name: breadcrumbLabel, path: canonicalPath },
        ]}
        structuredData={{
          about: {
            '@type': 'Thing',
            name: heading,
          },
          datePublished: '2026-12-07',
        }}
      />
      <Header
        currentPath={currentPath}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
      />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterFeatureFm">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterFeatureFm)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-10 sm:pb-16 flex flex-col space-y-8 text-left"
      >
        <Breadcrumb items={[{ name: 'home', path: '/' }, { name: breadcrumbLabel }]} />

        {/* Header Title */}
        <div className="border-b border-black dark:border-white pb-4 space-y-2">
          <div className="inline-block border border-black dark:border-white text-black dark:text-white px-2 py-0.5 text-[11px] font-normal tracking-wide">
            feature.fm · legal
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            {heading}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 font-normal">
            effective date: december 2026 · drunk ponies / for the drunkest
          </p>
        </div>

        {/* Feature.FM Terms of Service Sections */}
        {(isTerms || isBoth) && (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
            {isBoth && (
              <div className="border-b border-black/20 dark:border-white/25 pb-2">
                <h2 className="text-lg sm:text-xl font-normal text-black dark:text-white">
                  part 1 · terms of service for feature.fm pages
                </h2>
              </div>
            )}

            <section id="ffm-tos-overview" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                1. scope &amp; acceptance
              </h2>
              <p>
                these terms of service govern your access to and use of smart links, pre-save campaigns, bio links, action pages, contests, and promotional landing pages operated by drunk ponies ("drunk ponies", "we", "us", or "our") through the feature.fm platform ("feature.fm pages"). by visiting, clicking links on, or interacting with any of our feature.fm pages, you agree to be bound by these terms as well as feature.fm&apos;s own platform terms of service.
              </p>
            </section>

            <section id="ffm-tos-presaves" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                2. pre-saves, library actions &amp; streaming platforms
              </h2>
              <p>
                our feature.fm pages allow you to preview music, navigate to third-party digital service providers ("dsps", such as spotify, apple music, youtube music, deezer, tidal, soundcloud, bandcamp, and amazon music), and opt into pre-save, pre-add, or artist/playlist follow actions.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-neutral-700 dark:text-neutral-300">
                <li>
                  when you authorize a pre-save or follow action, you instruct feature.fm and the selected streaming platform to automatically add the designated release to your library or follow the specified artist or label profile upon release.
                </li>
                <li>
                  release dates, regional availability, tracklists, and library delivery depend on the third-party streaming platforms and distributors; drunk ponies does not guarantee uninterrupted dsp availability or exact delivery timing.
                </li>
                <li>
                  you may revoke permissions granted to feature.fm at any time directly within your connected streaming service account settings.
                </li>
              </ul>
            </section>

            <section id="ffm-tos-promotions" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                3. promotional actions, unlocks &amp; acceptable use
              </h2>
              <p>
                certain feature.fm pages may feature promotional unlocks, exclusive content, or fan sign-up incentives. you agree to use feature.fm pages only for lawful, personal, non-commercial purposes and not to use automated scripts, bots, fraudulent accounts, or deceptive methods to manipulate click counts, entries, or streaming actions. we reserve the right to modify, pause, or discontinue any campaign page at any time without notice.
              </p>
            </section>

            <section id="ffm-tos-ip" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                4. intellectual property
              </h2>
              <p>
                all audio previews, cover artwork, artist names, visual media, trademarks, logos, and copy displayed on drunk ponies feature.fm pages are owned by drunk ponies, its artists, or respective rights holders. you may not download, scrape, redistribute, or exploit any media or branding without prior written authorization.
              </p>
            </section>

            <section id="ffm-tos-third-party" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                5. third-party services &amp; external links
              </h2>
              <p>
                feature.fm pages route you to external websites and applications operated by third parties, including feature.fm, music streaming services, online stores, ticketing platforms, and social networks. drunk ponies does not own or control those third-party platforms and is not responsible for their availability, content, pricing, or terms.
              </p>
            </section>

            <section id="ffm-tos-liability" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                6. disclaimer &amp; limitation of liability
              </h2>
              <p>
                all feature.fm pages and campaign features are provided on an "as is" and "as available" basis without warranties of any kind, express or implied. to the fullest extent permitted by applicable law, drunk ponies and for the drunkest shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of your use of or inability to use any feature.fm page or linked service.
              </p>
            </section>
          </div>
        )}

        {/* Feature.FM Privacy Policy Sections */}
        {(isPrivacy || isBoth) && (
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
            {isBoth && (
              <div className="border-b border-black/20 dark:border-white/25 pb-2 pt-4">
                <h2 className="text-lg sm:text-xl font-normal text-black dark:text-white">
                  part 2 · privacy policy for feature.fm pages
                </h2>
              </div>
            )}

            <section id="ffm-privacy-scope" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                1. scope of this privacy policy
              </h2>
              <p>
                this privacy policy describes how personal and technical information is collected, processed, and protected when you visit or interact with drunk ponies smart links, pre-save campaigns, bio links, and landing pages hosted via feature.fm ("feature.fm pages"). feature.fm provides the underlying campaign infrastructure for these pages and processes data in accordance with both this policy and feature.fm&apos;s own privacy policy.
              </p>
            </section>

            <section id="ffm-privacy-collection" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                2. information we &amp; feature.fm collect
              </h2>
              <p>
                depending on how you interact with a feature.fm page, the following categories of information may be collected:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-neutral-700 dark:text-neutral-300">
                <li>
                  <span className="text-black dark:text-white">usage &amp; device telemetry:</span> browser type, operating system, device type, referring source, timestamps, page views, and which music service or link button you click, along with truncated/processed ip address and approximate city, region, or country for routing and aggregate analytics.
                </li>
                <li>
                  <span className="text-black dark:text-white">streaming service authorization data (pre-saves):</span> if you choose to pre-save a release or follow an artist through spotify, apple music, deezer, tidal, amazon music, or another supported dsp, feature.fm receives temporary oauth tokens and basic account identifiers (such as service user id and, where permitted by the dsp, email address) solely to complete the action you requested.
                </li>
                <li>
                  <span className="text-black dark:text-white">voluntary fan submissions:</span> if a campaign page includes an email capture, newsletter opt-in, or promotional entry form, we collect the email address or details you voluntarily submit.
                </li>
              </ul>
            </section>

            <section id="ffm-privacy-use" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                3. how information is used
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-neutral-700 dark:text-neutral-300">
                <li>to route you accurately to your preferred streaming store, merch shop, or social destination.</li>
                <li>to fulfill requested pre-saves, library additions, and artist/playlist follows when music is released.</li>
                <li>to remember your preferred music service across visits so smart links open faster.</li>
                <li>to measure aggregate campaign performance, geographic reach, and referral attribution, and to detect automated abuse or bot traffic.</li>
                <li>to send release updates or label news when you have explicitly opted in to receive communications from drunk ponies.</li>
              </ul>
            </section>

            <section id="ffm-privacy-cookies" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                4. cookies, pixels &amp; tracking technologies
              </h2>
              <p>
                feature.fm pages may use strictly necessary cookies, local storage (for example, remembering your preferred streaming service), and campaign analytics or advertising pixels where configured and permitted by your region and consent settings. you can manage or clear cookies and browser storage at any time through your browser settings or via applicable consent banners shown on feature.fm pages.
              </p>
            </section>

            <section id="ffm-privacy-sharing" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                5. data sharing &amp; retention
              </h2>
              <p>
                drunk ponies does not sell your personal information. data from feature.fm pages is processed by feature.fm as our service provider, transmitted to the specific streaming platform you authorize when performing a pre-save, shared with email/newsletter processors if you opt into label communications, or disclosed if legally required to comply with applicable law or protect rights and safety. personal data is retained only for as long as needed to fulfill the campaign, maintain required legal records, or honor your subscription preferences.
              </p>
            </section>

            <section id="ffm-privacy-rights" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                6. your privacy choices &amp; rights
              </h2>
              <p>
                you may opt out of marketing emails at any time using the unsubscribe link in any message, revoke pre-save access permissions directly in your streaming service&apos;s connected apps settings, or request access to, correction of, or deletion of personal information held by drunk ponies by contacting us at the email address below. depending on where you live (such as the eea, uk, or california), you may also have additional statutory rights to object to or restrict certain processing.
              </p>
            </section>

            <section id="ffm-privacy-children" className="space-y-2 scroll-mt-24">
              <h2 className="text-sm sm:text-base font-normal text-black dark:text-white underline underline-offset-4">
                7. children&apos;s privacy &amp; policy updates
              </h2>
              <p>
                our feature.fm pages are not directed to children under 13 (or the minimum digital consent age in your jurisdiction), and we do not knowingly collect personal data from children. we may update this policy from time to time; changes take effect immediately upon posting with an updated effective date.
              </p>
            </section>
          </div>
        )}

        {/* Contact & Updates Footer Section */}
        <section className="space-y-2 border-t border-black/15 dark:border-white/25 pt-4 text-xs sm:text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
          <h2 className="text-sm sm:text-base font-normal text-black dark:text-white">
            contact &amp; privacy requests
          </h2>
          <p>
            for any questions, legal notices, or privacy/data deletion requests regarding drunk ponies feature.fm pages, please contact us at{' '}
            <button
              type="button"
              onClick={() => setIsEmailModalOpen(true)}
              className="underline underline-offset-4 hover:opacity-50 transition-opacity cursor-pointer inline font-normal text-black dark:text-white"
            >
              contact@drunkponies.com
            </button>
            .
          </p>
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
        email="contact@drunkponies.com"
      />
      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </div>
  );
};
