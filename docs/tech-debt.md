# Technical Debt

Updated: 2026-12-11

## New Supabase project and migration boundary

Status: SCHEMA AND EDGE FUNCTIONS ACTIVE; USER AND MEDIA DATA NOT MIGRATED.

- The active project is `prively` (`tvkxbgmdwgnxpbzooddc`) in organization Burlas.
- All 263 repository migrations are registered; 136 public tables have RLS, all four Storage buckets are private, and all 36 Edge Functions are active.
- A live count confirmed 0 Auth users, 0 `media_assets` rows and 0 Storage objects. The migration covers schema and function deployment only.
- The previous project is not available in the connected Supabase account. Its Auth records, business rows and Storage objects cannot be copied without access or a complete export.
- CAPTCHA and leaked-password protection are disabled in the new Auth configuration. The launch and wallet production flags remain off.
- The latest advisor check has no critical issues. It reports one intentionally public feature-flags SECURITY DEFINER function and 191 authenticated-callable SECURITY DEFINER functions requiring a continued per-function review.

## Streamtape delivery

Status: IMPLEMENTED IN MAIN; NEW-PROJECT REAL-FLOW CERTIFICATION PENDING.

The intended path remains:

B2 private origin -> one-hour presigned read URL -> Streamtape Remote Upload -> bounded status polling -> authorized embed.

The new Supabase project lists the Streamtape functions as active, but it has no media rows or Storage objects. A real upload, poll-to-ready, playback authorization, and provider-secret check have not been repeated against this project. Historical provider tests belonged to the previous Supabase project and do not certify the new one.

The retry contract is now bounded to two upload attempts. Transient and expired-source failures return an asset to `not_started` only while one attempt remains. Authentication, missing configuration, provider rejection and exhausted attempts stay terminal. The creator studio exposes retryable creator-owned video assets after refresh.

## Credentials and operational blockers

Credential values from the supplied attachments were not copied into the repository. They must be revoked and replaced before being configured in the new project because they were disclosed in the task material.

The approved tip commission is 10%; the product monetization specification's 20% proposal is superseded by the user's decision on 2026-12-11. The live `platform_settings` and Creator Terms v1.0.0 already match: 20% default, 10% tips and 0% meetings. No database migration is needed for this decision. Legal review and the other launch gates remain separate blockers.

- No legacy data export or restore has been verified.
- No separate staging project or provider restore drill exists.
- Auth password-leak protection and CAPTCHA still need provider configuration.
- Legal approval, published terms/privacy, KYC and payment-provider certifications, moderation staffing and external security testing remain launch gates.
- Backup execution and recovery have not been proven.
- The frontend Vercel deployment remains intentionally deferred by the user.
- Current documentation no longer carries historical Streamtape asset identifiers or embed URLs. Earlier public commits still contain those values; published history was left intact for Lovable sync. Review and remove the corresponding provider objects or disable their access before any public launch.

Do not mark the platform production-ready or create a Streamtape completion tag until the new project's secrets are rotated and verified, real media is migrated or recreated under consent, the actual provider flow passes, and the remaining launch gates are closed.
