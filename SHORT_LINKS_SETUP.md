# Short links setup

The dashboard lives at `/links`, and created short links use `/s/<code>` on the same domain as this site. The `/s/` route is handled by a Vercel Function and the short-link data lives in Supabase.

## 1. Create the Supabase table

In the Supabase project SQL editor, run [`supabase/schema.sql`](supabase/schema.sql).

Row Level Security is enabled. Signed-in users can manage only their own links. The redirect function uses the server-only service role key to resolve codes; do not put that key in a `VITE_` variable or client code.

## 2. Restrict signups to business email domains

The `/links` page offers sign-in and sign-up. Signups are limited to `@yamicroft.com`, `@lainako.com`, `@drunkponies.com`, and `@dponi.es` by the server-side [`api/signup.ts`](api/signup.ts) route. It sends an invitation email and leaves direct Supabase signups disabled. Users follow the invitation link to set their password.

Supabase's **Before User Created** hook can also enforce a domain allowlist, but the project dashboard reports that hook requires a Team or Enterprise plan. The server-side invite route keeps the current plan and checks the same domain allowlist before it can create an account.

For a larger rollout, configure custom SMTP in Supabase. Its default email service is best-effort and limited to two emails per hour.

## 3. Configure Vercel environment variables

Add these values to the Vercel project for Production and any Preview environments you use:

- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key (`sb_publishable_...`)
- `SUPABASE_URL` — the same Supabase project URL, used by the redirect function
- `SUPABASE_SECRET_KEY` — Supabase secret key (`sb_secret_...`), server-side only

Redeploy after adding or changing environment variables. `.env.example` lists the same names for local setup.

## 4. Deploy and use

Deploy the repository to Vercel. Visit `https://your-domain/links`, sign in with an approved account, then create links. Links look like `https://your-domain/s/release-name`.

If you want a dedicated short domain, add it to this same Vercel project in Project Settings → Domains and set its DNS records as Vercel directs. The dashboard will then produce links using whichever domain the user opened it on.
