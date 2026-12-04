import React, { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Mail, Disc, Link2, ArrowRight, Link } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { PageMeta } from './PageMeta';
import { Breadcrumb } from './Breadcrumb';
import { TurnstileWidget } from './TurnstileWidget';
import { SPINNING_LOGO_URL, scheduleIdlePreload } from '../lib/imageAssets';
import type { Session } from '@supabase/supabase-js';
import { TURNSTILE_SITE_KEY, formatAuthErrorMessage, supabase } from '../lib/supabase';

const authInputClass = 'w-full border border-black/25 dark:border-white/25 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-black dark:focus:border-white';
const authButtonClass = 'inline-flex items-center justify-center gap-2 border border-black dark:border-white px-4 py-2.5 text-xs uppercase tracking-wider transition-colors hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black disabled:cursor-not-allowed disabled:opacity-40';

interface PortalItem {
  id: string;
  title: string;
  description: string;
  url: string;
  buttonLabel: string;
  icon: React.ReactNode;
  external?: boolean;
}

const PORTAL_LINKS: PortalItem[] = [
  {
    id: 'email',
    title: 'email login',
    description: 'access your @drunkponies.com inbox, calendar, and label communications via outlook web.',
    url: 'https://outlook.com/drunkponies.com',
    buttonLabel: 'open email portal',
    icon: <Mail className="w-4 h-4" />,
    external: true,
  },
  {
    id: 'distro',
    title: 'distro login',
    description: 'manage music distribution, upcoming release deliveries, catalog metadata, and streaming analytics.',
    url: 'https://web.labelcaster.com/signin',
    buttonLabel: 'open distro portal',
    icon: <Disc className="w-4 h-4" />,
    external: true,
  },
  {
    id: 'short-links',
    title: 'short-link manager',
    description: 'create, copy, and manage custom or random dponi.es and /s/ short links using your drunk ponies account.',
    url: '/links',
    buttonLabel: 'open short-link manager',
    icon: <Link className="w-4 h-4" />,
    external: false,
  },
  {
    id: 'smart-urls',
    title: 'smart urls',
    description: 'submit requests to create or update release smart links, pre-save pages, and short urls.',
    url: 'https://forms.gle/1TJLSjMJrD7MKQAX7',
    buttonLabel: 'open smart urls form',
    icon: <Link2 className="w-4 h-4" />,
    external: true,
  },
];

export const PortalPage: React.FC = () => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetCount, setCaptchaResetCount] = useState(0);

  function resetCaptcha() {
    setCaptchaToken(null);
    setCaptchaResetCount((count) => count + 1);
  }

  useEffect(() => {
    return scheduleIdlePreload(SPINNING_LOGO_URL);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setAuthReady(true);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setAuthError('complete the cloudflare verification first.');
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
        ...(captchaToken ? { options: { captchaToken } } : {}),
      });
      if (error) setAuthError(formatAuthErrorMessage(error.message, Boolean(TURNSTILE_SITE_KEY)));
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'could not sign in. please try again.');
    } finally {
      setAuthBusy(false);
      resetCaptcha();
    }
  }

  async function sendPasswordReset(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setAuthError('complete the cloudflare verification first.');
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    setAuthNotice('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/links`,
        ...(captchaToken ? { captchaToken } : {}),
      });
      if (error) setAuthError(formatAuthErrorMessage(error.message, Boolean(TURNSTILE_SITE_KEY)));
      else setAuthNotice('if an account exists for that email, a password reset link is on its way');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'could not send the reset link. please try again.');
    } finally {
      setAuthBusy(false);
      resetCaptcha();
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
  }

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title="staff & artist portal logins | drunk ponies"
        description="private access directory for drunk ponies staff and roster artists to sign in to label webmail, distribution portals, and smart url tools."
        canonicalPath="/portal"
        noindex={true}
        nofollow={true}
        schemaType="WebPage"
        structuredData={{ isAccessibleForFree: false }}
      />
      <Header currentPath="/portal" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterPortal">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterPortal)" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-3xl mx-auto px-5 sm:px-8 pt-6">
        <Breadcrumb />
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col justify-center space-y-8"
      >
        {/* Header Title */}
        <div className="border-b border-black dark:border-white pb-4 space-y-2 text-left">
          <div className="inline-block border border-black dark:border-white px-2 py-0.5 text-[11px] font-normal tracking-wide bg-black dark:bg-white text-white dark:text-black">
            staff & artist access
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            portal logins
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-normal">
            {session ? 'direct sign-in and tool links for drunk ponies staff and roster artists.' : 'sign in with your approved drunk ponies account to continue.'}
          </p>
        </div>

        {!supabase ? (
          <section className="border border-black/20 p-5 text-sm leading-6 dark:border-white/25">
            Portal sign-in is not configured. Please contact <a className="underline" href="mailto:support@drunkponies.com">support@drunkponies.com</a>.
          </section>
        ) : !authReady ? (
          <p className="border border-black/20 p-5 text-sm dark:border-white/25">checking your sign-in…</p>
        ) : !session ? (
          <section className="max-w-md border border-black dark:border-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            <p className="mb-5 text-sm leading-6 text-neutral-700 dark:text-neutral-300">
              use the same account as the short links dashboard. accounts are invite-only.
            </p>
            <form onSubmit={isResettingPassword ? sendPasswordReset : signIn} className="space-y-5">
              <label className="block space-y-2 text-xs uppercase tracking-wider">email
                <input className={authInputClass} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              {!isResettingPassword && <label className="block space-y-2 text-xs uppercase tracking-wider">password
                <input className={authInputClass} type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>}
              {TURNSTILE_SITE_KEY && (
                <TurnstileWidget
                  siteKey={TURNSTILE_SITE_KEY}
                  resetCounter={captchaResetCount}
                  onTokenChange={setCaptchaToken}
                />
              )}
              <button className={authButtonClass} disabled={authBusy || (Boolean(TURNSTILE_SITE_KEY) && !captchaToken)}>
                {authBusy ? (isResettingPassword ? 'sending link…' : 'signing in…') : (isResettingPassword ? 'send reset link' : 'sign in')}
              </button>
            </form>
            <button type="button" className="mt-5 block text-xs underline underline-offset-4 opacity-70 hover:opacity-100" onClick={() => { setIsResettingPassword((value) => !value); setAuthError(''); setAuthNotice(''); resetCaptcha(); }}>
              {isResettingPassword ? 'back to sign in' : 'forgot password?'}
            </button>
            {!isResettingPassword && <p className="mt-5 text-xs leading-5 opacity-60">need an account? email <a className="underline" href="mailto:support@drunkponies.com">support@drunkponies.com</a>.</p>}
            {(authError || authNotice) && <p role="status" className={`mt-5 border p-3 text-sm ${authError ? 'border-red-500/60 text-red-700 dark:text-red-300' : 'border-black/20 dark:border-white/25'}`}>{authError || authNotice}</p>}
          </section>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <a href="/links" className={authButtonClass}>
                <Link className="w-3.5 h-3.5" aria-hidden="true" />
                <span>short-link manager</span>
              </a>
              <button className={authButtonClass} onClick={signOut}>sign out</button>
            </div>

            {/* Portal Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {PORTAL_LINKS.map((portal, index) => (
            <motion.section
              key={portal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 * (index + 1), ease: [0.16, 1, 0.3, 1] }}
              aria-label={portal.title}
              className="border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] flex flex-col justify-between space-y-5 text-left"
            >
              <div className="space-y-2.5">
                <div className="flex items-center">
                  <span className="inline-flex items-center justify-center w-8 h-8 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white">
                    {portal.icon}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-normal tracking-tight text-black dark:text-white pt-1">
                  {portal.title}
                </h2>

                <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {portal.description}
                </p>
              </div>

              <div className="pt-2 border-t border-black/10 dark:border-white/25">
                <a
                  href={portal.url}
                  target={portal.external !== false ? '_blank' : undefined}
                  rel={portal.external !== false ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center justify-center gap-2 w-full border border-black dark:border-white bg-white dark:bg-black hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black px-4 py-2.5 text-xs sm:text-sm font-normal text-black dark:text-white transition-all duration-200 shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2.5px_2.5px_0px_0px_rgba(255,255,255,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                >
                  <span>{portal.buttonLabel}</span>
                  {portal.external !== false ? (
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </a>
              </div>
            </motion.section>
              ))}
            </div>

            {/* Support Footer Note */}
            <div className="border border-black/25 dark:border-white/40 bg-neutral-50/70 dark:bg-neutral-950 p-4 text-xs text-neutral-700 dark:text-neutral-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
              <span>need account provisioning or login help?</span>
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(true)}
                className="underline underline-offset-4 text-black dark:text-white hover:opacity-50 transition-opacity cursor-pointer text-left sm:text-right font-normal"
              >
                contact@drunkponies.com
              </button>
            </div>
          </>
        )}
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
