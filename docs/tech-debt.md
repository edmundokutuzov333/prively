# Technical Debt

Updated: 2026-12-11

## New Supabase project and migration boundary

Status: SCHEMA AND EDGE FUNCTIONS ACTIVE; USER AND MEDIA DATA NOT MIGRATED.

- The active project is `prively` (`tvkxbgmdwgnxpbzooddc`) in organization Burlas.
- The repository has 264 migration files; the remote ledger has 265 entries. Versions `20261211080000` and `20261211081904` both name `phase10_duplicate_policy_cleanup`; preserve the history until it is reconciled through a controlled migration workflow. The project has 136 public tables with RLS, all four Storage buckets are private, and all 36 Edge Functions are active.
- A live count confirmed 0 Auth users, 0 `media_assets` rows and 0 Storage objects. The migration covers schema and function deployment only.
- The user confirmed the previous Supabase project was deleted on 2026-12-11. There is no legacy Auth, business-data or Storage export to migrate; the new project is the sole active source and remains empty.
- CAPTCHA and leaked-password protection are disabled in the new Auth configuration. The launch and wallet production flags remain off. The GitHub `Supabase Preview` check still targets the deleted project `gaonupelgtpfthouyobh` and fails with `Remote migration versions not found in local migrations directory`; the new project GitHub integration has not been connected yet.
- The latest advisor check has no critical issues. It reports one intentionally public feature-flags SECURITY DEFINER function and 191 authenticated-callable SECURITY DEFINER functions requiring a continued per-function review.

## Streamtape delivery

Status: IMPLEMENTED IN MAIN; NEW-PROJECT REAL-FLOW CERTIFICATION PENDING.

The intended path remains:

B2 private origin -> one-hour presigned read URL -> Streamtape Remote Upload -> bounded status polling -> authorized embed.

The new project has no media rows or Storage objects; the legacy project was deleted, so its old provider records and Storage manifest are unavailable. A real upload, poll-to-ready, playback authorization and provider-secret check have not been repeated. Historical provider tests from the deleted source do not certify the new runtime.

The retry contract is now bounded to two upload attempts. Transient and expired-source failures return an asset to `not_started` only while one attempt remains. Authentication, missing configuration, provider rejection and exhausted attempts stay terminal. The creator studio exposes retryable creator-owned video assets after refresh.

## Credentials and operational blockers

Credential values from the supplied attachments were not copied into the repository. They must be revoked and replaced before being configured in the new project because they were disclosed in the task material.

The approved tip commission is 10%; the product monetization specification's 20% proposal is superseded by the user's decision on 2026-12-11. The live `platform_settings` and Creator Terms v1.0.0 already match: 20% default, 10% tips and 0% meetings. No database migration is needed for this decision. Legal review and the other launch gates remain separate blockers.

- The former project was deleted before an export or restore; no legacy data can be recovered through the connected account.
- No separate staging project or provider restore drill exists.
- Auth password-leak protection and CAPTCHA still need provider configuration.
- Legal approval, published terms/privacy, KYC and payment-provider certifications, moderation staffing and external security testing remain launch gates.
- Backup execution and recovery have not been proven.
- The manual `.github/workflows/deploy.yml` uses a separate GitHub Actions path and remains unconfigured; Vercel Git auto-deploy does not depend on that workflow.
- Vercel Git auto-deploy for `main` has been restored and verified on commit `1d0d2bd3a200b1cc05e912263eed31578979235c`; the Vercel check is green. The production browser smoke was skipped because `PRIVELY_PRODUCTION_URL` is unset.
- Current documentation no longer carries historical Streamtape asset identifiers or embed URLs. Earlier public commits still contain those values; published history was left intact for Lovable sync. Review and remove the corresponding provider objects or disable their access before any public launch.

Do not mark the platform production-ready or create a Streamtape completion tag until a new consented media asset is uploaded in the new project, the actual provider flow passes, and the remaining launch gates are closed.

## Media upload resumability

The B2 upload path currently sends one presigned `PUT` request with a five-minute timeout. It does not implement chunked multipart upload, resume after interruption, or bounded per-part retries. The Supabase Storage TUS path is resumable, but that does not cover the active B2 origin path. This remains open against the Phase 5 resumable-upload requirement.

## Account email visibility

The connected Supabase tools expose the Burlas organization and project metadata, but not the Supabase account profile or login email. The new project currently has zero Auth users, which does not identify the account used to sign in to Supabase.
