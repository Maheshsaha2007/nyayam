/**
 * SQL & Query Parameter Injection Guard
 * ---------------------------------------------------------------------------
 * Prevents SQL injection and PostgREST filter injection by:
 *   1. Allowing only whitelisted table/column identifiers
 *   2. Validating UUIDs, slugs, and bounded integer limits
 *   3. Escaping PostgREST `.or()` / `.ilike()` special syntax characters
 *   4. Providing safe parameterized query helpers
 */

const SAFE_IDENTIFIER_RE = /^[a-z_][a-z0-9_]{0,62}$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_RE = /^[a-z0-9-]{1,80}$/;

const ALLOWED_TABLES = new Set([
  "profiles",
  "practice_areas",
  "advocates",
  "advocate_practice_areas",
  "availability_slots",
  "ai_chat_sessions",
  "ai_chat_messages",
  "subscriptions",
  "bookings",
  "payments",
  "consultations",
  "documents",
  "feedback",
  "audit_log",
]);

const ALLOWED_SORT_COLUMNS: Record<string, ReadonlySet<string>> = {
  advocates: new Set(["fee", "experience_years", "cases_resolved", "created_at", "full_name"]),
  bookings: new Set(["created_at", "status", "amount_inr"]),
  consultations: new Set(["created_at", "consultation_date"]),
  ai_chat_sessions: new Set(["updated_at", "created_at"]),
};

export function assertSafeSqlIdentifier(identifier: string): string {
  if (!SAFE_IDENTIFIER_RE.test(identifier)) {
    throw new Error(`Unsafe SQL identifier rejected: ${identifier}`);
  }
  return identifier;
}

export function assertAllowedTable(table: string): string {
  assertSafeSqlIdentifier(table);
  if (!ALLOWED_TABLES.has(table)) {
    throw new Error(`Disallowed table name: ${table}`);
  }
  return table;
}

export function assertAllowedSortColumn(table: string, column: string): string {
  assertAllowedTable(table);
  assertSafeSqlIdentifier(column);
  const allowed = ALLOWED_SORT_COLUMNS[table];
  if (!allowed || !allowed.has(column)) {
    throw new Error(`Disallowed sort column "${column}" for table "${table}"`);
  }
  return column;
}

export function isValidUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function assertValidSlug(value: string): string {
  if (!SLUG_RE.test(value)) {
    throw new Error(`Invalid slug parameter: ${value}`);
  }
  return value;
}

/**
 * Escapes special characters for PostgREST `.or()` and SQL `LIKE` / `ILIKE`
 * patterns so user search strings cannot alter filter clauses or wildcard abuse.
 */
export function sanitizeSearchQuery(raw: string, maxLength = 100): string {
  return raw
    .trim()
    .slice(0, maxLength)
    .replace(/[\0\x08\x09\x1a\n\r"'\\;%_(),.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Escapes SQL LIKE wildcards while preserving normal search characters.
 */
export function escapeSqlLikePattern(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/%/g, "\\%")
    .replace(/_/g, "\\_");
}

/**
 * Detects blatant SQL injection payloads in untrusted inputs for defense-in-depth logging/rejection.
 */
export function containsSuspiciousSqlSyntax(input: string): boolean {
  const suspicious =
    /(\bunion\s+select\b|\bdrop\s+table\b|\binsert\s+into\b|\bdelete\s+from\b|;\s*--|\/\*[\s\S]*?\*\/|'\s+or\s+['0-9]+=\s*['0-9]+)/i;
  return suspicious.test(input);
}

/**
 * Builds a strictly parameterized SQL query descriptor (never string-interpolated).
 */
export function buildParameterizedQuery(
  table: string,
  columns: string[],
  whereEquals: Record<string, string | number | boolean>,
  options?: { orderBy?: string; ascending?: boolean; limit?: number; offset?: number }
): { sql: string; params: unknown[] } {
  const safeTable = assertAllowedTable(table);
  const safeColumns = columns.map(assertSafeSqlIdentifier);
  const params: unknown[] = [];
  const clauses: string[] = [];

  for (const [col, val] of Object.entries(whereEquals)) {
    const safeCol = assertSafeSqlIdentifier(col);
    params.push(val);
    clauses.push(`"${safeCol}" = $${params.length}`);
  }

  let sql = `SELECT ${safeColumns.map((c) => `"${c}"`).join(", ")} FROM "public"."${safeTable}"`;
  if (clauses.length > 0) {
    sql += ` WHERE ${clauses.join(" AND ")}`;
  }

  if (options?.orderBy) {
    const safeOrder = assertAllowedSortColumn(safeTable, options.orderBy);
    sql += ` ORDER BY "${safeOrder}" ${options.ascending ? "ASC" : "DESC"}`;
  }

  const limit = Math.min(Math.max(1, Number(options?.limit ?? 20)), 100);
  const offset = Math.max(0, Number(options?.offset ?? 0));
  params.push(limit, offset);
  sql += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

  return { sql, params };
}
