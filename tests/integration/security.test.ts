import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  hashPasswordSync,
  isArgon2idHash,
  verifyPassword,
} from "@/lib/crypto/password";
import { hasPermission } from "@/lib/rbac";
import {
  getSessionCookieConfig,
  shouldUseSecureCookies,
  signSession,
  verifySessionToken,
} from "@/lib/auth";
import { verifyEdgeSessionToken } from "@/lib/edge-session";
import { sanitizeForClient } from "@/lib/config/server-env";
import {
  assertAllowedSortColumn,
  assertAllowedTable,
  buildParameterizedQuery,
  containsSuspiciousSqlSyntax,
  sanitizeSearchQuery,
} from "@/lib/security/sql-guard";

describe("Security Controls Integration", () => {
  it("hashes and verifies passcodes using Argon2id PHC strings", async () => {
    const hash = await hashPassword("NyayPass#2026");
    assert.equal(isArgon2idHash(hash), true);
    assert.match(hash, /^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
    assert.equal(await verifyPassword("NyayPass#2026", hash), true);
    assert.equal(await verifyPassword("wrong-passcode", hash), false);

    const syncHash = hashPasswordSync("123456");
    assert.equal(await verifyPassword("123456", syncHash), true);
  });

  it("enforces RBAC permissions across citizen, lawyer, and admin roles", () => {
    assert.equal(hasPermission("citizen", "bookings:create"), true);
    assert.equal(hasPermission("citizen", "lawyer-dashboard:manage"), false);
    assert.equal(hasPermission("citizen", "admin:backup"), false);

    assert.equal(hasPermission("lawyer", "lawyer-dashboard:manage"), true);
    assert.equal(hasPermission("lawyer", "consultations:notes:write"), true);
    assert.equal(hasPermission("lawyer", "admin:backup"), false);

    assert.equal(hasPermission("admin", "admin:backup"), true);
    assert.equal(hasPermission("admin", "admin:metrics"), true);
    assert.equal(hasPermission("admin", "lawyer-dashboard:manage"), true);
  });

  it("signs and verifies session tokens in both Node and Edge verifiers", async () => {
    const token = signSession({
      userId: "user-123",
      role: "lawyer",
      name: "Adv. Meera",
      lawyerId: "adv-meera-iyer",
    });

    const nodeSession = verifySessionToken(token);
    assert.ok(nodeSession);
    assert.equal(nodeSession.role, "lawyer");
    assert.equal(nodeSession.lawyerId, "adv-meera-iyer");

    const edgeSession = await verifyEdgeSessionToken(token, undefined);
    assert.ok(edgeSession);
    assert.equal(edgeSession.userId, "user-123");

    const tampered = token.slice(0, -3) + "xyz";
    assert.equal(verifySessionToken(tampered), null);
  });

  it("configures HttpOnly, SameSite, and Secure cookies appropriately", () => {
    const httpsReq = new Request("https://nyayshakti.in/api/auth/login", {
      headers: { "x-forwarded-proto": "https", host: "nyayshakti.in" },
    });
    assert.equal(shouldUseSecureCookies(httpsReq), true);
    const cookie = getSessionCookieConfig("tok", httpsReq);
    assert.equal(cookie.httpOnly, true);
    assert.equal(cookie.secure, true);
    assert.equal(cookie.sameSite, "lax");
    assert.equal(cookie.path, "/");
  });

  it("strips server-only secrets via sanitizeForClient", () => {
    const sanitized = sanitizeForClient({
      id: "u1",
      name: "Citizen",
      aadhaarHash: "secret-hash",
      passwordHash: "$argon2id$...",
      passcodeHash: "$argon2id$...",
    });
    assert.equal("aadhaarHash" in sanitized, false);
    assert.equal("passwordHash" in sanitized, false);
    assert.equal("passcodeHash" in sanitized, false);
    assert.equal(sanitized.name, "Citizen");
  });

  it("blocks SQL injection syntax and enforces parameterized query building", () => {
    assert.equal(
      containsSuspiciousSqlSyntax("Delhi'; DROP TABLE users; --"),
      true
    );
    assert.equal(
      containsSuspiciousSqlSyntax("1 UNION SELECT password FROM profiles"),
      true
    );
    assert.equal(containsSuspiciousSqlSyntax("Pune District Court"), false);

    assert.equal(
      sanitizeSearchQuery("Pune, Maharashtra(); --"),
      "Pune Maharashtra --"
    );

    assert.throws(() => assertAllowedTable("pg_shadow"));
    assert.throws(() => assertAllowedSortColumn("advocates", "1=1;DROP"));

    const built = buildParameterizedQuery(
      "advocates",
      ["id", "full_name", "city"],
      { city: "Pune" },
      { orderBy: "fee", ascending: true, limit: 10, offset: 0 }
    );
    assert.match(built.sql, /WHERE "city" = \$1 ORDER BY "fee" ASC LIMIT \$2 OFFSET \$3/);
    assert.deepEqual(built.params, ["Pune", 10, 0]);
  });
});
