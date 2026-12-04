import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { Session } from '@supabase/supabase-js';
import { ArrowLeft, ArrowUpRight, Check, Copy, Link2, LogOut, Plus, Trash2 } from 'lucide-react';
import { supabase, type ShortLink } from '../lib/supabase';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { PageMeta } from './PageMeta';
import { SPINNING_LOGO_URL, scheduleIdlePreload } from '../lib/imageAssets';

const inputClass =
  'w-full border border-black/35 dark:border-white/40 bg-white dark:bg-black text-black dark:text-white px-3 py-2.5 text-sm font-normal normal-case outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-neutral-400 dark:placeholder:text-neutral-500';

const buttonClass =
  'inline-flex items-center justify-center gap-2 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black px-4 py-2.5 text-xs sm:text-sm font-normal whitespace-nowrap transition-all duration-150 cursor-pointer shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2.5px_2.5px_0px_0px_rgba(255,255,255,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40';

const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white px-4 py-2.5 text-xs sm:text-sm font-normal whitespace-nowrap transition-all duration-150 cursor-pointer shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,0.35)] dark:shadow-[2.5px_2.5px_0px_0px_rgba(255,255,255,0.45)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40';

const codeModeClass =
  'inline-flex items-center gap-2 border px-3 py-2 text-xs sm:text-sm font-normal transition-colors cursor-pointer';

function formatError(error: unknown) {
  return error instanceof Error ? error.message : 'something went wrong. please try again.';
}

function makeCode() {
  const alphabet = '23456789abcdefghjkmnpqrstuvwxyz';
  const maxUnbiasedByte = Math.floor(256 / alphabet.length) * alphabet.length;
  const values = new Uint8Array(16);
  let code = '';

  while (code.length < 8) {
    crypto.getRandomValues(values);
    for (const value of values) {
      if (value >= maxUnbiasedByte) continue;
      code += alphabet[value % alphabet.length];
      if (code.length === 8) break;
    }
  }

  return code;
}

function authLinkType(): 'invite' | 'recovery' | null {
  const hashType = new URLSearchParams(window.location.hash.slice(1)).get('type');
  const queryType = new URLSearchParams(window.location.search).get('type');
  const type = hashType || queryType;
  return type === 'invite' || type === 'recovery' ? type : null;
}

export function ShortLinksPage() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordFlow, setPasswordFlow] = useState<'invite' | 'recovery' | null>(authLinkType);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [destination, setDestination] = useState('');
  const [codeMode, setCodeMode] = useState<'random' | 'custom'>('random');
  const [customCode, setCustomCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    return scheduleIdlePreload(SPINNING_LOGO_URL);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session && authLinkType()) setPasswordFlow(authLinkType());
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (nextSession && (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY')) {
        const linkType = authLinkType();
        if (linkType) setPasswordFlow(linkType);
        else if (event === 'PASSWORD_RECOVERY') setPasswordFlow('recovery');
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !session) {
      setLinks([]);
      return;
    }
    let cancelled = false;
    supabase
      .from('short_links')
      .select('code,destination,created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (cancelled) return;
        if (queryError) setError(queryError.message);
        else setLinks((data ?? []) as ShortLink[]);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInError) setError(signInError.message);
    else setSession(data.session);
    setBusy(false);
  }

  async function setInvitePassword(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    setNotice('');
    const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });
    if (passwordError) setError(passwordError.message);
    else {
      setPasswordFlow(null);
      setNewPassword('');
      window.history.replaceState({}, document.title, '/links');
      setNotice(passwordFlow === 'recovery' ? 'password reset successfully' : 'password set');
    }
    setBusy(false);
  }

  async function sendPasswordReset(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    setNotice('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/links`,
    });
    if (resetError) setError(resetError.message);
    else setNotice('if an account exists for that email, a password reset link is on its way');
    setBusy(false);
  }

  async function createLink(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !session?.user) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      let parsed: URL;
      try {
        parsed = new URL(destination.trim());
      } catch {
        setError('enter a complete URL starting with https://');
        return;
      }
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        setError('only http and https links are supported');
        return;
      }

      const code = customCode.trim();
      if (codeMode === 'custom' && !/^[a-zA-Z0-9_-]{3,40}$/.test(code)) {
        setError('use 3–40 letters, numbers, hyphens, or underscores for the short code');
        return;
      }

      let createdLink: ShortLink | null = null;
      let insertError: {
        code: string;
        message: string;
        details?: string | null;
        hint?: string | null;
      } | null = null;
      const attempts = codeMode === 'random' ? 5 : 1;

      for (let attempt = 0; attempt < attempts; attempt += 1) {
        const nextCode = codeMode === 'random' ? makeCode() : code;
        const { data, error: dbError } = await supabase
          .from('short_links')
          .insert({ code: nextCode, destination: parsed.toString(), user_id: session.user.id })
          .select('code,destination,created_at')
          .single();

        if (dbError) {
          if (codeMode === 'random' && dbError.code === '23505') continue;
          insertError = dbError;
          break;
        }

        createdLink = data as ShortLink;
        break;
      }

      if (insertError) {
        if (insertError.code === '23505') setError('that short code is already taken');
        else {
          const diagnostic = [insertError.message, insertError.details, insertError.hint]
            .filter(Boolean)
            .join(' — ');
          setError(`could not create the link (${insertError.code}): ${diagnostic}`);
        }
      } else if (!createdLink) {
        setError('could not generate a unique short code. please try again.');
      } else {
        setLinks((current) => [createdLink!, ...current]);
        setDestination('');
        setCustomCode('');
        setNotice('short link created');
      }
    } catch (createError) {
      setError(`could not create the link: ${formatError(createError)}`);
    } finally {
      setBusy(false);
    }
  }

  async function removeLink(code: string) {
    if (!supabase) return;
    const { error: deleteError } = await supabase.from('short_links').delete().eq('code', code);
    if (deleteError) setError(deleteError.message);
    else setLinks((current) => current.filter((link) => link.code !== code));
  }

  async function copyLink(code: string) {
    const value = `${window.location.origin}/s/${code}`;
    await navigator.clipboard.writeText(value);
    setCopied(code);
    window.setTimeout(() => setCopied(''), 1600);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  }

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title="short links | drunk ponies"
        description="private short-link manager for drunk ponies staff and roster artists."
        canonicalPath="/links"
        noindex={true}
        nofollow={true}
        schemaType="WebPage"
        structuredData={{ isAccessibleForFree: false }}
      />
      <Header currentPath="/links" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterLinks">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterLinks)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16 flex flex-col space-y-8 text-left"
      >
        {/* Top Back Navigation & Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a href="/portal" className={buttonClass}>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>portal</span>
          </a>
          {session && (
            <button type="button" className={buttonClass} onClick={signOut}>
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>sign out</span>
            </button>
          )}
        </div>

        {/* Header Title */}
        <header className="border-b border-black dark:border-white pb-4 space-y-2">
          <div className="inline-block border border-black dark:border-white px-2 py-0.5 text-[11px] font-normal tracking-wide bg-black dark:bg-white text-white dark:text-black">
            private dashboard
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            short links
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-normal">
            {session
              ? 'create, copy, and manage custom or random short links for drunk ponies.'
              : 'sign in with your approved drunk ponies account to manage short links.'}
          </p>
        </header>

        {!supabase ? (
          <section className="border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] text-xs sm:text-sm leading-relaxed">
            add <code className="font-mono normal-case">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono normal-case">VITE_SUPABASE_PUBLISHABLE_KEY</code> to the
            project environment variables, then redeploy to enable sign-in.
          </section>
        ) : !authReady ? (
          <p className="border border-black/25 dark:border-white/30 p-5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
            checking your session…
          </p>
        ) : session && passwordFlow ? (
          <section className="max-w-md border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            <form onSubmit={setInvitePassword} className="space-y-5">
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                {passwordFlow === 'recovery'
                  ? 'choose a new password for your account.'
                  : 'your invitation is confirmed. set a password to finish creating your account.'}
              </p>
              <label className="block space-y-2 text-xs text-black dark:text-white">
                <span>new password</span>
                <input
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </label>
              <button type="submit" className={primaryButtonClass} disabled={busy}>
                {busy
                  ? 'saving password…'
                  : passwordFlow === 'recovery'
                  ? 'reset password'
                  : 'set password'}
              </button>
            </form>
          </section>
        ) : !session ? (
          <section className="max-w-md border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            <p className="mb-5 text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
              {isResettingPassword
                ? "enter your account email and we'll send a password reset link."
                : 'sign in to create and manage short links.'}
            </p>
            <form
              onSubmit={isResettingPassword ? sendPasswordReset : signIn}
              className="space-y-4"
            >
              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>email</span>
                <input
                  className={inputClass}
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              {!isResettingPassword && (
                <label className="block space-y-1.5 text-xs text-black dark:text-white">
                  <span>password</span>
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </label>
              )}
              <button type="submit" className={primaryButtonClass} disabled={busy}>
                {busy
                  ? isResettingPassword
                    ? 'sending link…'
                    : 'signing in…'
                  : isResettingPassword
                  ? 'send reset link'
                  : 'sign in'}
              </button>
            </form>
            {isResettingPassword ? (
              <button
                type="button"
                className="mt-5 block text-xs underline underline-offset-4 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer"
                onClick={() => {
                  setIsResettingPassword(false);
                  setError('');
                  setNotice('');
                }}
              >
                back to sign in
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="mt-5 block text-xs underline underline-offset-4 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer"
                  onClick={() => {
                    setIsResettingPassword(true);
                    setError('');
                    setNotice('');
                  }}
                >
                  forgot password?
                </button>
                <p className="mt-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  accounts are invite-only. to request access, email{' '}
                  <a
                    className="underline underline-offset-4 text-black dark:text-white hover:opacity-60"
                    href="mailto:support@drunkponies.com?subject=Short%20links%20dashboard%20access"
                  >
                    support@drunkponies.com
                  </a>
                  .
                </p>
              </>
            )}
          </section>
        ) : (
          <>
            {/* Create Short Link Card */}
            <form
              onSubmit={createLink}
              className="border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] space-y-5"
            >
              <div className="flex items-center gap-2 border-b border-black/15 dark:border-white/25 pb-3 text-xs sm:text-sm font-normal text-black dark:text-white">
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>create a short link</span>
              </div>

              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>destination url</span>
                <input
                  className={inputClass}
                  type="url"
                  placeholder="https://example.com/page"
                  required
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                />
              </label>

              <fieldset className="space-y-2.5">
                <legend className="text-xs text-black dark:text-white">short code</legend>
                <div className="flex flex-wrap gap-2">
                  <label
                    className={`${codeModeClass} ${
                      codeMode === 'random'
                        ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                        : 'border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="code-mode"
                      value="random"
                      checked={codeMode === 'random'}
                      onChange={() => setCodeMode('random')}
                      className="sr-only"
                    />
                    <span>random code</span>
                  </label>
                  <label
                    className={`${codeModeClass} ${
                      codeMode === 'custom'
                        ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                        : 'border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="code-mode"
                      value="custom"
                      checked={codeMode === 'custom'}
                      onChange={() => setCodeMode('custom')}
                      className="sr-only"
                    />
                    <span>custom code</span>
                  </label>
                </div>

                {codeMode === 'random' ? (
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    we&apos;ll generate a unique 8-character code using letters and numbers.
                  </p>
                ) : (
                  <div className="flex items-center border border-black/35 dark:border-white/40 bg-white dark:bg-black focus-within:border-black dark:focus-within:border-white transition-colors">
                    <span className="whitespace-nowrap border-r border-black/20 dark:border-white/25 px-3 py-2.5 text-xs font-mono normal-case text-neutral-600 dark:text-neutral-400">
                      /s/
                    </span>
                    <input
                      className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm normal-case text-black dark:text-white outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
                      placeholder="release-name"
                      value={customCode}
                      onChange={(event) => setCustomCode(event.target.value)}
                    />
                  </div>
                )}
              </fieldset>

              <button type="submit" className={primaryButtonClass} disabled={busy}>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{busy ? 'creating…' : 'create link'}</span>
              </button>
            </form>

            {/* Saved Links List */}
            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-black dark:border-white pb-3">
                <h2 className="text-lg sm:text-xl font-normal tracking-tight text-black dark:text-white">
                  your links
                </h2>
                <span className="text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                  {links.length} total
                </span>
              </div>

              {links.length === 0 ? (
                <div className="border border-black/25 dark:border-white/30 bg-white dark:bg-black p-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                  no links yet
                </div>
              ) : (
                <ul className="border border-black dark:border-white bg-white dark:bg-black divide-y divide-black/15 dark:divide-white/25 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                  {links.map((link) => (
                    <li
                      key={link.code}
                      className="flex flex-col gap-3 p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <a
                          href={`/s/${encodeURIComponent(link.code)}`}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm normal-case underline underline-offset-4 text-black dark:text-white hover:opacity-60 transition-opacity break-all"
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>
                            {window.location.host}/s/{link.code}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                        <p className="truncate text-xs normal-case text-neutral-600 dark:text-neutral-400">
                          {link.destination}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          className={buttonClass}
                          onClick={() => copyLink(link.code)}
                          aria-label="copy short link"
                        >
                          {copied === link.code ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{copied === link.code ? 'copied' : 'copy'}</span>
                        </button>
                        <button
                          type="button"
                          className={buttonClass}
                          onClick={() => removeLink(link.code)}
                          aria-label="delete short link"
                          title="delete link"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {(error || notice) && (
          <p
            role="status"
            className={`border p-3.5 text-xs sm:text-sm ${
              error
                ? 'border-red-600 dark:border-red-400 text-red-700 dark:text-red-300 bg-red-50/60 dark:bg-red-950/30'
                : 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-950 text-black dark:text-white'
            }`}
          >
            {error || notice}
          </p>
        )}

        {/* Support Footer Note */}
        <div className="border border-black/25 dark:border-white/40 bg-neutral-50/70 dark:bg-neutral-950 p-4 text-xs text-neutral-700 dark:text-neutral-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
          <span>need help or account provisioning?</span>
          <a
            href="mailto:support@drunkponies.com"
            className="underline underline-offset-4 text-black dark:text-white hover:opacity-50 transition-opacity font-normal"
          >
            support@drunkponies.com
          </a>
        </div>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/links"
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
}
