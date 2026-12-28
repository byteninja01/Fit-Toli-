import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project.supabase.co') &&
    !supabaseAnonKey.includes('your-anon-key-here'),
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * FR-001: Silently create or restore an anonymous session without asking for
 * an email address or password. Returns null when Supabase is unconfigured or offline.
 */
export async function ensureAnonymousSession(): Promise<string | null> {
  if (!supabase) return null;

  try {
    const { data: existing, error: readError } = await supabase.auth.getSession();
    if (!readError && existing.session?.user.id) {
      return existing.session.user.id;
    }

    const { data: signedIn, error: signInError } = await supabase.auth.signInAnonymously();
    if (signInError || !signedIn.user?.id) {
      return null;
    }

    return signedIn.user.id;
  } catch {
    return null;
  }
}
