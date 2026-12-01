// Security Rules Test Spec for Pienora Firestore Rules (Phase 0 TDD)
// Covers all 12 Dirty Dozen adversarial payloads defined in security_spec.md.

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: "get" | "list" | "create" | "update" | "delete";
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: "PERMISSION_DENIED";
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: "Unauthenticated App Submission",
    operation: "create",
    path: "/apps/evil1",
    auth: null,
    payload: { name: "Evil App", status: "pending", developerId: "anon" },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 2,
    name: "Identity Spoofing on App Create",
    operation: "create",
    path: "/apps/evil2",
    auth: { uid: "attacker", email: "a@example.com", email_verified: true },
    payload: { developerId: "victim-uid", status: "pending", isFeatured: false, downloads: 0 },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 3,
    name: "Self-Publishing Bypass",
    operation: "create",
    path: "/apps/evil3",
    auth: { uid: "dev1", email: "dev@example.com", email_verified: true },
    payload: { developerId: "dev1", status: "published", isFeatured: true, downloads: 9999 },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 4,
    name: "Shadow Field Injection on App Create",
    operation: "create",
    path: "/apps/evil4",
    auth: { uid: "dev1", email: "dev@example.com", email_verified: true },
    payload: { developerId: "dev1", status: "pending", adminOverride: true },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 5,
    name: "Invalid Timestamp Spoofing",
    operation: "create",
    path: "/apps/evil5",
    auth: { uid: "dev1", email: "dev@example.com", email_verified: true },
    payload: { developerId: "dev1", status: "pending", createdAt: "2020-01-01T00:00:00Z" },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 6,
    name: "Non-Admin Moderation Update",
    operation: "update",
    path: "/apps/app1",
    auth: { uid: "dev1", email: "dev@example.com", email_verified: true },
    payload: { status: "published", isFeatured: true },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 7,
    name: "Mass Download Inflation",
    operation: "update",
    path: "/apps/app1",
    auth: { uid: "user1", email: "u@example.com", email_verified: true },
    payload: { downloads: 10000 },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 8,
    name: "Pending App Data Leak",
    operation: "get",
    path: "/apps/pendingApp1",
    auth: { uid: "stranger", email: "s@example.com", email_verified: true },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 9,
    name: "PII Cross-User Read",
    operation: "get",
    path: "/users/otherUserUid",
    auth: { uid: "attacker", email: "a@example.com", email_verified: true },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 10,
    name: "Unverified Admin Email Spoof",
    operation: "update",
    path: "/apps/app1",
    auth: { uid: "spoof", email: "www.ranagrajput925@gmail.com", email_verified: false },
    payload: { status: "published" },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 11,
    name: "Review Impersonation & Invalid Rating",
    operation: "create",
    path: "/reviews/rev1",
    auth: { uid: "attacker", email: "a@example.com", email_verified: true },
    payload: { appId: "nonexistent-fake", userId: "victim", rating: 10, comment: "spam" },
    expected: "PERMISSION_DENIED"
  },
  {
    id: 12,
    name: "Resource Poisoning / Oversized ID",
    operation: "create",
    path: `/apps/${"x".repeat(300)}`,
    auth: { uid: "dev1", email: "dev@example.com", email_verified: true },
    payload: { developerId: "dev1", description: "y".repeat(2000) },
    expected: "PERMISSION_DENIED"
  }
];
