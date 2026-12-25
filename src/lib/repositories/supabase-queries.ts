/**
 * Parameterized, N+1-Free Supabase Query Repository
 * ---------------------------------------------------------------------------
 * Demonstrates & executes batched relational Supabase queries using single
 * round-trip joins, parameterized filters (no SQL/PostgREST injection),
 * strict timeouts, and circuit breaker protection.
 */

import { getSupabaseAdmin } from "../supabase";
import { getCircuitBreaker } from "../resilience/circuit-breaker";
import { withTimeout } from "../resilience/timeout";
import {
  assertValidSlug,
  containsSuspiciousSqlSyntax,
  isValidUuid,
  sanitizeSearchQuery,
} from "../security/sql-guard";

const supabaseBreaker = getCircuitBreaker("supabase", {
  failureThreshold: 4,
  resetTimeoutMs: 20_000,
  callTimeoutMs: 4000,
});

export interface AdvocateQueryFilters {
  category?: string | null;
  search?: string | null;
  language?: string | null;
  page?: number;
  limit?: number;
}

export async function querySupabaseAdvocates(filters: AdvocateQueryFilters) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  if (filters.search && containsSuspiciousSqlSyntax(filters.search)) {
    throw new Error("Rejected malformed search query.");
  }

  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(Math.max(1, filters.limit ?? 10), 50);
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  return supabaseBreaker.execute(async () => {
    // Single batched relational query fetching advocate + practice areas (no N+1)
    let query = supabase
      .from("advocates")
      .select(
        `
        id, slug, full_name, bar_council_id, bar_council_state,
        experience_years, languages, city, court_affiliation, fee,
        availability, bio, verified_at, cases_resolved,
        advocate_practice_areas(practice_areas(slug))
      `,
        { count: "exact" }
      )
      .eq("verification_status", "verified");

    if (filters.category) {
      assertValidSlug(filters.category);
    }

    if (filters.language) {
      const safeLang = sanitizeSearchQuery(filters.language, 40);
      if (safeLang) {
        query = query.contains("languages", [safeLang]);
      }
    }

    if (filters.search) {
      const safeSearch = sanitizeSearchQuery(filters.search, 80);
      if (safeSearch) {
        // PostgREST parameterized filter values after strict escaping
        query = query.or(
          `full_name.ilike.%${safeSearch}%,city.ilike.%${safeSearch}%,bar_council_id.ilike.%${safeSearch}%,court_affiliation.ilike.%${safeSearch}%`
        );
      }
    }

    const { data, count, error } = await withTimeout(
      Promise.resolve(query.range(from, to)),
      4000,
      "supabase.advocates.list"
    );

    if (error) {
      throw new Error(`Supabase query failed: ${error.message}`);
    }

    return { rows: data ?? [], total: count ?? 0 };
  });
}

export async function querySupabaseProfileBundle(userId: string) {
  const supabase = getSupabaseAdmin();
  if (!supabase || !isValidUuid(userId)) return null;

  return supabaseBreaker.execute(async () => {
    // Batched parallel queries (O(1) round-trips, zero N+1 loops)
    const [profileRes, bookingsRes, consultationsRes, paymentsRes, chatsRes] =
      await withTimeout(
        Promise.all([
          supabase.from("profiles").select("*").eq("id", userId).single(),
          supabase
            .from("bookings")
            .select("*, advocate:advocates(id, full_name, bar_council_id, city, fee)")
            .eq("citizen_id", userId)
            .order("created_at", { ascending: false })
            .limit(25),
          supabase
            .from("consultations")
            .select("*")
            .eq("citizen_id", userId)
            .order("created_at", { ascending: false })
            .limit(25),
          supabase
            .from("payments")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(25),
          supabase
            .from("ai_chat_sessions")
            .select("*, messages:ai_chat_messages(*)")
            .eq("user_id", userId)
            .order("updated_at", { ascending: false })
            .limit(20),
        ]),
        4500,
        "supabase.profile.bundle"
      );

    if (profileRes.error) {
      throw new Error(`Profile query failed: ${profileRes.error.message}`);
    }

    return {
      profile: profileRes.data,
      bookings: bookingsRes.data ?? [],
      consultations: consultationsRes.data ?? [],
      payments: paymentsRes.data ?? [],
      chats: chatsRes.data ?? [],
    };
  });
}
