type VercelRequest = { method?: string; query: Record<string, string | string[] | undefined> };
type VercelResponse = {
  status(code: number): VercelResponse;
  send(body: string): VercelResponse;
  setHeader(name: string, value: string): void;
  redirect(code: number, destination: string): VercelResponse;
};

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return response.status(405).send('method not allowed');
  }

  const code = String(request.query.code ?? '');
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(code)) {
    return response.status(404).send('short link not found');
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const legacyServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const apiKey = secretKey || legacyServiceRoleKey;
  if (!supabaseUrl || !apiKey) {
    return response.status(503).send('short links are not configured');
  }

  try {
    const query = new URL('/rest/v1/short_links', supabaseUrl);
    query.searchParams.set('select', 'destination');
    query.searchParams.set('code', `eq.${code}`);
    query.searchParams.set('limit', '1');
    const headers: Record<string, string> = { apikey: apiKey };
    if (!secretKey && legacyServiceRoleKey) {
      headers.Authorization = `Bearer ${legacyServiceRoleKey}`;
    }
    const result = await fetch(query, { headers });
    if (!result.ok) return response.status(502).send('could not look up short link');
    const rows = await result.json() as Array<{ destination: string }>;
    const destination = rows[0]?.destination;
    if (!destination) return response.status(404).send('short link not found');

    let safeUrl: URL;
    try { safeUrl = new URL(destination); }
    catch { return response.status(404).send('short link not found'); }
    if (!['http:', 'https:'].includes(safeUrl.protocol)) {
      return response.status(404).send('short link not found');
    }
    response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return response.redirect(302, safeUrl.toString());
  } catch {
    return response.status(502).send('could not look up short link');
  }
}
