import { test } from "node:test";
import assert from "node:assert/strict";
import {
  expiresAt,
  isExpired,
  isTokenShaped,
  mayAssignRole,
  normalizeClientName,
  normalizeEmail,
  permissionsFor,
  roleCan,
  seatsUsed,
} from "./roles.ts";

test("only the owner may transfer codes or manage billing", () => {
  assert.equal(roleCan("owner", "codes.transfer"), true);
  assert.equal(roleCan("owner", "billing.manage"), true);
  for (const role of ["admin", "editor", "viewer"] as const) {
    assert.equal(roleCan(role, "codes.transfer"), false, role);
    assert.equal(roleCan(role, "billing.manage"), false, role);
  }
});

test("viewers only read; editors edit and create but manage nobody", () => {
  assert.deepEqual([...permissionsFor("viewer")], ["codes.read"]);
  assert.equal(roleCan("editor", "codes.edit"), true);
  assert.equal(roleCan("editor", "codes.create"), true);
  assert.equal(roleCan("editor", "members.manage"), false);
  assert.equal(roleCan("editor", "clients.manage"), false);
  assert.equal(roleCan("admin", "members.manage"), true);
  assert.equal(roleCan("admin", "clients.manage"), true);
});

test("editors and viewers cannot hand out roles", () => {
  assert.equal(mayAssignRole("owner", "admin"), true);
  assert.equal(mayAssignRole("admin", "editor"), true);
  assert.equal(mayAssignRole("editor", "viewer"), false);
  assert.equal(mayAssignRole("viewer", "viewer"), false);
});

test("seats count the owner, joined members and open invites, not expired ones", () => {
  const now = new Date("2026-12-21T12:00:00Z");
  assert.equal(seatsUsed([], now), 1);
  assert.equal(
    seatsUsed(
      [
        { acceptedAt: "2026-12-20T00:00:00Z", inviteExpiresAt: null },
        { acceptedAt: null, inviteExpiresAt: "2026-12-25T00:00:00Z" },
        { acceptedAt: null, inviteExpiresAt: "2026-12-20T00:00:00Z" },
      ],
      now,
    ),
    3,
  );
});

test("expiry is exclusive and missing dates count as expired", () => {
  const now = new Date("2026-12-21T00:00:00Z");
  assert.equal(isExpired(expiresAt(now, 7), now), false);
  assert.equal(isExpired(now, now), true);
  assert.equal(isExpired(null, now), true);
});

test("emails and client names are normalised or refused", () => {
  assert.equal(normalizeEmail("  Anna@Example.COM "), "anna@example.com");
  assert.equal(normalizeEmail("not-an-email"), null);
  assert.equal(normalizeEmail(42), null);
  assert.equal(normalizeClientName("  Café   Roma "), "Café Roma");
  assert.equal(normalizeClientName("   "), null);
  assert.equal(normalizeClientName("x".repeat(81)), null);
});

test("only 43-character base64url tokens are looked up", () => {
  assert.equal(isTokenShaped("a".repeat(43)), true);
  assert.equal(isTokenShaped("a".repeat(42)), false);
  assert.equal(isTokenShaped("a".repeat(42) + "/"), false);
  assert.equal(isTokenShaped(undefined), false);
});
