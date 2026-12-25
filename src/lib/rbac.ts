/**
 * Role-Based Access Control (RBAC)
 * ---------------------------------------------------------------------------
 * Enforces explicit role & permission checks across API routes and server
 * actions for `citizen`, `lawyer` (advocate), and `admin` roles.
 */

import { NextResponse } from "next/server";
import { getServerSession } from "./auth";
import type { SessionPayload, UserRole } from "./types";

export type Permission =
  | "chat:use"
  | "bookings:create"
  | "bookings:read:own"
  | "bookings:read:assigned"
  | "bookings:read:all"
  | "bookings:update:participant"
  | "consultations:complete"
  | "consultations:read:participant"
  | "consultations:notes:write"
  | "lawyer-dashboard:manage"
  | "profile:read:own"
  | "profile:write:own"
  | "subscriptions:create"
  | "payments:create"
  | "admin:metrics"
  | "admin:backup"
  | "admin:audit";

const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<Permission>> = {
  citizen: new Set<Permission>([
    "chat:use",
    "bookings:create",
    "bookings:read:own",
    "bookings:update:participant",
    "consultations:complete",
    "consultations:read:participant",
    "profile:read:own",
    "profile:write:own",
    "subscriptions:create",
    "payments:create",
  ]),
  lawyer: new Set<Permission>([
    "chat:use",
    "bookings:read:assigned",
    "bookings:update:participant",
    "consultations:complete",
    "consultations:read:participant",
    "consultations:notes:write",
    "lawyer-dashboard:manage",
    "profile:read:own",
  ]),
  admin: new Set<Permission>([
    "chat:use",
    "bookings:create",
    "bookings:read:own",
    "bookings:read:assigned",
    "bookings:read:all",
    "bookings:update:participant",
    "consultations:complete",
    "consultations:read:participant",
    "consultations:notes:write",
    "lawyer-dashboard:manage",
    "profile:read:own",
    "profile:write:own",
    "subscriptions:create",
    "payments:create",
    "admin:metrics",
    "admin:backup",
    "admin:audit",
  ]),
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function hasAnyRole(role: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(role);
}

export type AuthCheckResult =
  | { ok: true; session: SessionPayload }
  | { ok: false; response: NextResponse };

export async function requireAuth(options?: {
  roles?: UserRole[];
  permissions?: Permission[];
  unauthorizedMessage?: string;
  forbiddenMessage?: string;
}): Promise<AuthCheckResult> {
  const session = await getServerSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: options?.unauthorizedMessage || "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (options?.roles && !hasAnyRole(session.role, options.roles)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: options?.forbiddenMessage || "Insufficient role permissions." },
        { status: 403 }
      ),
    };
  }

  if (options?.permissions) {
    const allowed = options.permissions.every((perm) =>
      hasPermission(session.role, perm)
    );
    if (!allowed) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: options?.forbiddenMessage || "Forbidden: missing required permission." },
          { status: 403 }
        ),
      };
    }
  }

  return { ok: true, session };
}
