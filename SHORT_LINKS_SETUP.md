Failed to create stream fd: Operation not permitted
Failed to create stream fd: Operation not permitted
Failed to create stream fd: Operation not permitted
# Short links setup

The dashboard lives at `/links`, and created short links use `/s/<code>` on the same domain as this site. The `/s/` route is handled by a Vercel Function and the short-link data lives in Supabase.

## 1. Create the Supabase table

In the Supabase project SQL editor, run [`supabase/schema.sql`](supabase/schema.sql).

Row Level Security is enabled. Signed-in users can manage only their own links. The redirect function uses the server-only service role key to resolve codes; do not put that key in a `VITE_` variable or client code.

## 2. Invite-only access

Supabase Auth's **Allow new users to sign up** setting is disabled, so people cannot create accounts themselves. The `/links` page offers sign-in and password reset only; it directs access requests to `support@drunkponies.com`.

To grant access, an administrator sends an invitation from Supabase Dashboard → Authentication → Users → Add user → Send invitation. Invitations can be sent to any email address. The recipient follows the invite link and sets a password. The public site does not send invitations or impose an email-domain allowlist.

Auth invitations and password resets use the configured Resend SMTP sender.

## 3. Configure Vercel environment variables

Add these values to the Vercel project for Production and any Preview environments you use:

- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key (`sb_publishable_...`)
- `SUPABASE_URL` — the same Supabase project URL, used by the redirect function
- `SUPABASE_SECRET_KEY` — Supabase secret key (`sb_secret_...`), server-side only

Redeploy after adding or changing environment variables. `.env.example` lists the same names for local setup.

## 4. Create and use short links

At `/links`, choose **random code** to create a unique eight-character alphanumeric code, or choose **custom code** to set one yourself. The finished link looks like `https://your-domain/s/abc123xy`.

Deploy the repository to Vercel. Sign in with an invited account, then create links.

If you want a dedicated short domain, add it to this same Vercel project in Project Settings → Domains and set its DNS records as Vercel directs. The dashboard will then produce links using whichever domain the user opened it on.
