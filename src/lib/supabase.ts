import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY || "";

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns a server-side Supabase admin client when SUPABASE_URL (not placeholder)
 * and SUPABASE_SECRET_KEY are configured. Returns null otherwise so the app
 * falls back cleanly to local JSON persistence.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (
    !supabaseUrl ||
    !supabaseSecretKey ||
    supabaseUrl.includes("YOUR_PROJECT_REF")
  ) {
    return null;
  }

  if (!cachedAdminClient) {
    cachedAdminClient = createClient(supabaseUrl, supabaseSecretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return cachedAdminClient;
}
