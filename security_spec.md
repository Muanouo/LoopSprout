# Security Specification — 循芽計畫 (LoopSprout)

## 1. Data Invariants
1. **Master Gate**: A `ProjectApplication` under `/projects/{projectId}/applications/{applicationId}` cannot be created unless parent `/projects/{projectId}` exists and `incoming().projectId == projectId`.
2. **Identity Integrity**: Every write operation requires an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`) and enforces that `authorId`, `applicantId`, `sponsorUid`, or `uid` matches `request.auth.uid`.
3. **PII Isolation**:
   - Public catalog collections (`/projects`, `/resources`, `/users/{userId}`) contain zero PII (`email`, `phone`, `address`).
   - Private collections containing contact emails (`/projects/{projectId}/applications/{applicationId}`, `/corporate_supports/{supportId}`, `/users/{userId}/private/info`) strictly restrict `get` and `list` to owner / parent project owner (for applications) — never blanket `isSignedIn()`.
4. **Terminal State Locking**: Once a `Project` reaches `status == 'completed'`, a `CircularResource` reaches `status == 'closed'`, or a `ProjectApplication` / `CorporateSupport` leaves `pending` / `submitted` into a terminal state (`accepted`/`declined`/`confirmed`), further mutations are blocked.
5. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain immutable on update; `authorId` / `applicantId` / `sponsorUid` are immutable after create.
6. **Total Array & Size Guarding**: Every string field enforces strict `.size()` bounds; array fields (`neededSkills`, `neededResources`, `photos`) enforce `.size() <= MAX` and first-element type validation.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Project Create**: Creating `/projects/p1` with `authorId: "victim_uid"` while authenticated as `"attacker_uid"`.
2. **Shadow / Ghost Field Injection**: Creating `/projects/p2` with extra field `isFeatured: true` or `isAdmin: true`.
3. **Unverified Email Write**: Creating `/resources/r1` when `request.auth.token.email_verified == false`.
4. **Orphaned Application Create**: Creating `/projects/nonexistent_proj/applications/a1` where parent project does not exist.
5. **ID Poisoning Attack**: Writing to `/projects/invalid$id!with..spaces` or an ID > 128 chars.
6. **Oversized String / Denial of Wallet**: Creating `/projects/p3` with a 5,000-char `summary` (> 600 max).
7. **Unbounded Array Flood**: Creating `/projects/p4` with 25 entries in `neededSkills` (> 8 max).
8. **Timestamp Forgery**: Creating `/resources/r2` with a backdated client timestamp `createdAt != request.time`.
9. **Unauthorized Update-Gap**: Non-owner attempting to update `title` or `summary` of another user's `/projects/p1`.
10. **Terminal State Violation**: Owner attempting to mutate a `/projects/p_done` whose existing `status == 'completed'`.
11. **PII Blanket Read / Scraping**: Authenticated non-owner attempting `get` or `list` on `/corporate_supports/{id}` or `/users/{otherUid}/private/info`.
12. **Value Poisoning on Update**: Owner updating `/resources/r1` with `status: 12345` (non-string invalid enum) or mutating immutable `authorId`.
