# Pienora Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **PII Isolation (`/users/{userId}`)**: User emails and mobile numbers are strictly private. Only the authenticated owner (`request.auth.uid == userId`) or a verified admin (`isAdmin()`) may read or write that document. Blanket listing of `/users` is forbidden.
2. **Developer Ownership & Moderation Gate (`/apps/{appId}`)**:
   - New submissions MUST be created by a verified signed-in user with `developerId == request.auth.uid`, `status == 'pending'`, `isFeatured == false`, `downloads == 0`, and `createdAt == request.time`.
   - Public users may only read (`get` / `list`) apps where `status == 'published'`. Developers may read their own apps (`developerId == request.auth.uid`). Admins may read all apps.
   - Only verified admins may approve/reject (`status`), promote (`isFeatured`), or edit `downloadUrl`/`onlineUrl`.
   - Once `status == 'rejected'` (terminal), non-admins cannot transition it.
   - Real click increments (`downloads == existing.downloads + 1`) are restricted to `status == 'published'` and only modify `downloads` by `+1`.
3. **Review Integrity (`/reviews/{reviewId}`)**:
   - Only verified signed-in users can create/update/delete reviews with `userId == request.auth.uid`, `rating` integer 1..5, `comment` <= 1000 chars, and a valid `appId` (either a curated `online-[0-9]+` ID or an existing document in `/apps/{appId}`).
   - `userId`, `appId`, and `createdAt` are immutable after creation.
4. **Admin Bootstrapping & Spoof Guard (`/admins/{adminId}`)**:
   - Admin checks require BOTH `request.auth != null` AND `request.auth.token.email_verified == true` when matching the bootstrapped admin email (`www.ranagrajput925@gmail.com`) OR an existing document in `/admins/$(request.auth.uid)`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Fail with PERMISSION_DENIED)
1. **Unauthenticated App Submission**: `create /apps/evil1` without auth.
2. **Identity Spoofing on App Create**: `create /apps/evil2` with `developerId: "other-uid"` != `request.auth.uid`.
3. **Self-Publishing Bypass**: `create /apps/evil3` with `status: "published"` or `isFeatured: true` or `downloads: 9999`.
4. **Shadow Field Injection on App Create**: `create /apps/evil4` adding `{ adminOverride: true }`.
5. **Invalid Timestamp Spoofing**: `create /apps/evil5` with backdated `createdAt` (`!= request.time`).
6. **Non-Admin Moderation Update**: `update /apps/app1` by developer changing `status` to `"published"` or `isFeatured` to `true`.
7. **Mass Download Inflation**: `update /apps/app1` changing `downloads` from `0` to `10000` (not `+1`).
8. **Pending App Data Leak**: `get /apps/pendingApp1` or `list /apps` without `status == 'published'` by non-owner non-admin.
9. **PII Cross-User Read**: `get /users/otherUserUid` or `list /users` by an authenticated non-owner non-admin.
10. **Unverified Admin Email Spoof**: `update /apps/app1` with token email `www.ranagrajput925@gmail.com` and `email_verified: false`.
11. **Review Impersonation / Rating Out-of-Bounds**: `create /reviews/rev1` with `userId: "victim"` or `rating: 10` or `appId: "nonexistent-fake-app"`.
12. **Resource Poisoning / Oversized ID**: `create /apps/<1500-char-id>` or `description` > 1500 chars or `screenshots` length > 5.
