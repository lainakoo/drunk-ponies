# Short links setup

The dashboard lives at `/links` on `drunkponies.com`. Created short links resolve at both **`https://dponi.es/<code>`** (root-level on the dedicated short domain) and **`https://drunkponies.com/s/<code>`** via the `/api/redirect` Vercel Function backed by Supabase.

## 1. Create or update the Supabase table

In the Supabase project SQL editor, run [`supabase/schema.sql`](supabase/schema.sql). The script is idempotent, so running it on an existing project adds the metadata, fallback-embed, and URL-variable columns plus the authenticated `update` policy cleanly.

Row Level Security is enabled. Signed-in users can manage only their own links. The redirect function uses the server-only service role key to resolve codes; do not put that key in a `VITE_` variable or client code.

## 2. Invite-only access & redirect URLs

Supabase Auth's **Allow new users to sign up** setting is disabled, so people cannot create accounts themselves. The `/links` page offers sign-in and password reset only; it directs access requests to `support@drunkponies.com`.

To grant access, an administrator sends an invitation from Supabase Dashboard → Authentication → Users → Add user → Send invitation. Under **Authentication → URL Configuration → Redirect URLs**, ensure `https://drunkponies.com/**` (and `https://dponi.es/**` if needed) is allowlisted.

## 3. Configure Vercel domains & environment variables

In **Vercel → Project Settings → Domains**, add `dponi.es` (with `www.dponi.es` redirecting to `dponi.es`) to the **same** project as `drunkponies.com`. Do not set a domain-level redirect from `dponi.es` to `drunkponies.com`—`vercel.json` handles host-scoped rewrites (`dponi.es/<code>` → `/api/redirect`) and redirects (`dponi.es/` and `dponi.es/links` → `https://drunkponies.com/...`).

Add these environment variables to the Vercel project:

- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key (`sb_publishable_...`)
- `VITE_SHORT_DOMAIN` — Optional short domain display override (defaults to `dponi.es`)
- `VITE_TURNSTILE_SITE_KEY` — Cloudflare Turnstile public site key (`0x...`), required on `/portal` and `/links` sign-in forms when Supabase Captcha protection is enabled (keep the Turnstile secret key only in Supabase Dashboard → Authentication → Attack Protection)
- `SUPABASE_URL` — the same Supabase project URL, used by `/api/redirect`
- `SUPABASE_SECRET_KEY` — Supabase secret key (`sb_secret_...`), server-side only

Redeploy after adding or changing environment variables. `.env.example` lists the same names for local setup.

## 4. Create, edit, and use short links

At `/links`, choose **random code** to create a unique eight-character alphanumeric code, or choose **custom code** to set one yourself. Both `https://dponi.es/<code>` and `https://drunkponies.com/s/<code>` resolve to the same link record and can be copied directly from each link card.

Click **edit** on any saved link to update its destination URL, rename its short code, customize or refresh OpenGraph preview metadata, add internal notes/tags, attach UTM or custom key-value query variables, choose a redirect code (`301`/`302`/`307`/`308`), pause/reactivate links, or set an expiration timestamp.
