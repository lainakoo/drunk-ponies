Failed to create stream fd: Operation not permitted
Failed to create stream fd: Operation not permitted
Failed to create stream fd: Operation not permitted
import { FormEvent, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ArrowUpRight, Check, Copy, Link2, LogOut, Plus, Trash2 } from 'lucide-react';
import { supabase, type ShortLink } from '../lib/supabase';

const inputClass = 'w-full border border-black/25 dark:border-white/25 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-black dark:focus:border-white';
const buttonClass = 'inline-flex items-center justify-center gap-2 border border-black dark:border-white px-4 py-2.5 text-xs uppercase tracking-wider transition-colors hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black disabled:cursor-not-allowed disabled:opacity-40';
const codeModeClass = 'inline-flex items-center gap-2 border border-black/25 px-3 py-2 text-xs dark:border-white/25';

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
    supabase.from('short_links').select('code,destination,created_at').order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (cancelled) return;
        if (queryError) setError(queryError.message);
        else setLinks((data ?? []) as ShortLink[]);
      });
    return () => { cancelled = true; };
  }, [session]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError('');
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError(signInError.message);
    else setSession(data.session);
    setBusy(false);
  }

  async function setInvitePassword(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setNotice('');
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
    setBusy(true); setError(''); setNotice('');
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
    setBusy(true); setError(''); setNotice('');
    try {
      let parsed: URL;
      try { parsed = new URL(destination.trim()); }
      catch { setError('enter a complete URL starting with https://'); return; }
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
      let insertError: { code: string; message: string; details?: string | null; hint?: string | null } | null = null;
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
          const diagnostic = [insertError.message, insertError.details, insertError.hint].filter(Boolean).join(' — ');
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
    <main className="min-h-screen bg-white px-5 py-10 text-black dark:bg-black dark:text-white sm:px-8 sm:py-16">
      <div className="mx-auto w-full max-w-3xl">
        <a href="/" className="text-xs uppercase tracking-widest opacity-60 hover:opacity-100">← drunk ponies</a>
        <header className="mt-10 flex items-start justify-between border-b border-black/20 pb-5 dark:border-white/25">
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] opacity-60">private dashboard</p>
            <h1 className="mt-2 text-3xl sm:text-4xl">short links</h1>
          </div>
          {session && <button className={buttonClass} onClick={signOut}><LogOut size={15} /> sign out</button>}
        </header>

        {!supabase ? (
          <section className="mt-8 border border-black/20 p-5 text-sm leading-6 dark:border-white/25">
            Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to the Vercel project environment variables, then redeploy to enable sign-in.
        </section>
        ) : !authReady ? <p className="mt-8 text-sm opacity-60">checking your session…</p> : session && passwordFlow ? (
          <form onSubmit={setInvitePassword} className="mt-8 max-w-md space-y-5">
            <p className="text-sm leading-6 opacity-70">{passwordFlow === 'recovery' ? 'Choose a new password for your account.' : 'Your invitation is confirmed. Set a password to finish creating your account.'}</p>
            <label className="block space-y-2 text-xs uppercase tracking-wider">new password<input className={inputClass} type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
            <button className={buttonClass} disabled={busy}>{busy ? 'saving password…' : passwordFlow === 'recovery' ? 'reset password' : 'set password'}</button>
          </form>
        ) : !session ? (
          <div className="mt-8 max-w-md">
            <p className="mb-5 text-sm leading-6 opacity-70">{isResettingPassword ? 'Enter your account email and we’ll send a password reset link.' : 'Sign in to create and manage short links.'}</p>
            <form onSubmit={isResettingPassword ? sendPasswordReset : signIn} className="space-y-5">
              <label className="block space-y-2 text-xs uppercase tracking-wider">email<input className={inputClass} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              {!isResettingPassword && <label className="block space-y-2 text-xs uppercase tracking-wider">password<input className={inputClass} type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>}
              <button className={buttonClass} disabled={busy}>{busy ? (isResettingPassword ? 'sending link…' : 'signing in…') : (isResettingPassword ? 'send reset link' : 'sign in')}</button>
            </form>
            {isResettingPassword ? (
              <button type="button" className="mt-5 block text-xs underline underline-offset-4 opacity-70 hover:opacity-100" onClick={() => { setIsResettingPassword(false); setError(''); setNotice(''); }}>back to sign in</button>
            ) : (
              <>
                <button type="button" className="mt-5 block text-xs underline underline-offset-4 opacity-70 hover:opacity-100" onClick={() => { setIsResettingPassword(true); setError(''); setNotice(''); }}>forgot password?</button>
                <p className="mt-5 text-xs leading-5 opacity-60">Accounts are invite-only. To request access, email <a className="underline underline-offset-4 hover:opacity-100" href="mailto:support@drunkponies.com?subject=Short%20links%20dashboard%20access">support@drunkponies.com</a>.</p>
              </>
            )}
          </div>
        ) : (
          <>
            <form onSubmit={createLink} className="mt-8 space-y-4 border border-black/20 p-5 dark:border-white/25 sm:p-6">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest"><Link2 size={15} /> create a short link</div>
              <label className="block space-y-2 text-xs uppercase tracking-wider">destination URL<input className={inputClass} type="url" placeholder="https://example.com/page" required value={destination} onChange={(event) => setDestination(event.target.value)} /></label>
              <fieldset className="space-y-2">
                <legend className="text-xs uppercase tracking-wider">short code</legend>
                <div className="flex flex-wrap gap-2">
                  <label className={`${codeModeClass} cursor-pointer`}>
                    <input type="radio" name="code-mode" value="random" checked={codeMode === 'random'} onChange={() => setCodeMode('random')} />
                    random code
                  </label>
                  <label className={`${codeModeClass} cursor-pointer`}>
                    <input type="radio" name="code-mode" value="custom" checked={codeMode === 'custom'} onChange={() => setCodeMode('custom')} />
                    custom code
                  </label>
                </div>
                {codeMode === 'random' ? (
                  <p className="text-xs opacity-55">we’ll generate a unique 8-character code using letters and numbers.</p>
                ) : (
                  <div className="flex items-center border border-black/25 dark:border-white/25"><span className="whitespace-nowrap border-r border-black/20 px-3 py-2.5 text-xs opacity-50 dark:border-white/25">/s/</span><input className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none" placeholder="release-name" value={customCode} onChange={(event) => setCustomCode(event.target.value)} /></div>
                )}
              </fieldset>
              <button className={buttonClass} disabled={busy}><Plus size={15} /> {busy ? 'creating…' : 'create link'}</button>
            </form>

            <section className="mt-10">
              <div className="mb-4 flex items-baseline justify-between border-b border-black/20 pb-3 dark:border-white/25"><h2 className="text-xs uppercase tracking-widest">your links</h2><span className="text-xs opacity-50">{links.length} total</span></div>
              {links.length === 0 ? <p className="py-8 text-center text-sm opacity-50">no links yet</p> : <ul className="divide-y divide-black/10 dark:divide-white/15">{links.map((link) => <li key={link.code} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0"><a href={`/s/${encodeURIComponent(link.code)}`} className="inline-flex items-center gap-1 text-sm underline underline-offset-4" target="_blank" rel="noreferrer">{window.location.host}/s/{link.code}<ArrowUpRight size={13} /></a><p className="mt-1 truncate text-xs opacity-50">{link.destination}</p></div>
                <div className="flex shrink-0 gap-2"><button className={buttonClass} onClick={() => copyLink(link.code)} aria-label="copy short link">{copied === link.code ? <Check size={14} /> : <Copy size={14} />}{copied === link.code ? 'copied' : 'copy'}</button><button className={buttonClass} onClick={() => removeLink(link.code)} aria-label="delete short link"><Trash2 size={14} /></button></div>
              </li>)}</ul>}
            </section>
          </>
        )}

        {(error || notice) && <p role="status" className={`mt-5 border p-3 text-sm ${error ? 'border-red-500/60 text-red-700 dark:text-red-300' : 'border-black/20 dark:border-white/25'}`}>{error || notice}</p>}
        <p className="mt-10 border-t border-black/15 pt-4 text-xs opacity-60 dark:border-white/20">Need help? <a className="underline underline-offset-4 hover:opacity-100" href="mailto:support@drunkponies.com">support@drunkponies.com</a></p>
      </div>
    </main>
  );
}
