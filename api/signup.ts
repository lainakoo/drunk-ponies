import { createClient } from '@supabase/supabase-js';

type VercelRequest = { method?: string; body?: unknown };
type VercelResponse = {
  status(code: number): VercelResponse;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
};

const allowedDomains = new Set(['yamicroft.com', 'lainako.com', 'drunkponies.com', 'dponi.es']);

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'method not allowed' });
  }

  const body = request.body && typeof request.body === 'object'
    ? request.body as { email?: unknown }
    : {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const parts = email.split('@');
  const domain = parts.length === 2 ? parts[1] : '';
  if (!parts[0] || !allowedDomains.has(domain)) {
    return response.status(400).json({
      error: 'sign-up is limited to @yamicroft.com, @lainako.com, @drunkponies.com, and @dponi.es addresses',
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !secretKey) {
    return response.status(503).json({ error: 'sign-ups are not configured' });
  }

  try {
    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const { error } = await supabase.auth.admin.inviteUserByEmail(email, {
      redirectTo: 'https://drunkponies.com/links',
    });
    if (error) {
      return response.status(400).json({
        error: 'could not send an invitation. If you already have an account, sign in instead.',
      });
    }

    return response.status(200).json({
      message: 'check your email for an invitation, then follow the link to set your password',
    });
  } catch {
    return response.status(502).json({ error: 'could not send the invitation. please try again' });
  }
}
