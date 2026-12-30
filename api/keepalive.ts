interface VercelLikeRequest {
  method?: string;
}

interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

/**
 * Lightweight scheduled keep-alive endpoint for Supabase free tier.
 * Invoked daily by Vercel Cron (see vercel.json) so the database does not
 * pause during evaluator review (SRS R-06, NFR-013).
 */
export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse,
): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' });
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your-project')) {
    res.status(200).json({ ok: true, skipped: 'SUPABASE_NOT_CONFIGURED' });
    return;
  }

  try {
    // Minimal read-only health request against PostgREST root (no personal data read)
    const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/`, {
      method: 'GET',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
    });
    res.status(200).json({ ok: response.ok, status: response.status });
  } catch {
    res.status(200).json({ ok: false, error: 'PING_FAILED' });
  }
}
