# Streamtape Video Delivery

Updated: 2026-12-11

## Scope

Streamtape is the Prively video hosting and delivery provider. Backblaze B2 remains the private origin for original media. This document describes the intended runtime path and separates current new-project verification from historical evidence.

## Current Supabase status

The active project is prively (ref tvkxbgmdwgnxpbzooddc). It has 263 registered migrations and active Streamtape Edge Functions. A live count found no Auth users, media assets or Storage objects. The user confirmed the previous Supabase project was deleted; its provider records and Storage manifest are unavailable and will not be migrated from that source.

The previous real-provider certification was performed before the source project was deleted. It does not prove that the new project's provider secrets, B2 access, uploads, polling, playback or authorization work. Provider credentials must be rotated and securely configured before a new real test. No credential values or legacy file identifiers are stored in this document.

## Production architecture

1. The creator uploads an original video to private Backblaze B2.
2. `streamtape-remote-upload` authenticates the creator, verifies ownership and media readiness, and generates a one-hour B2 read URL.
3. Streamtape Remote Upload fetches the file directly from B2. Prively persists the returned upload id and marks the asset as processing.
4. `public.poll_streamtape_uploads()` runs every two minutes through pg_cron and calls `streamtape-check-status` using a Vault-only internal token.
5. When Streamtape reports completed, Prively confirms the file through `/file/info`, persists `streamtape_file_id`, and marks the asset ready.
6. `get-video-playback-url` checks the normal media authorization chain before returning the Streamtape embed URL.
7. The frontend renders only the authorized Streamtape URL in an iframe. Direct B2 video delivery through `get-media-url` remains blocked.

## Streamtape API

Authentication uses query parameters read only from runtime secrets:

`login=STREAMTAPE_API_USERNAME&key=STREAMTAPE_API_PASSWORD`

- Remote Upload: `GET https://api.streamtape.com/remotedl/add`
- Status: `GET https://api.streamtape.com/remotedl/status`
- File info: `GET https://api.streamtape.com/file/info`
- Embed: `https://streamtape.com/e/{file_id}`

## Edge Functions

### streamtape-remote-upload

Input:

`{ "asset_id": "uuid", "folder_id": "optional" }`

Security contract:
- JWT required.
- Asset must belong to the authenticated creator.
- Asset must be a B2-backed video.
- Media must be processing-ready, integrity-verified, moderation-clean and scan-clean.
- Streamtape credentials are loaded from environment secrets.
- Missing configuration, authentication errors and provider rejection are terminal.
- Transient provider, source-expiry and generic upload failures allow at most one retry. Each attempt is counted.

### streamtape-check-status

Accepts the internal Vault-backed polling token or an authenticated creator request. Provider states handled are `processing`, `completed`, `failed` and `error`. Transient polling failures preserve the active processing state for the next bounded cron poll. A provider-reported upload failure returns to `not_started` only when an upload retry remains.

### get-video-playback-url

JWT required. The permission decision occurs before the embed URL is returned. The existing access layer enforces KYC, subscription or post visibility, blocks and media readiness. Successful access is written to `media_access_logs` with action `streamtape_embed`.

## Retry contract

At most two remote-upload attempts are allowed for one asset.

| Condition | Code | Retry |
|---|---|---|
| Streamtape unavailable, timeout, 429/509/5xx | `streamtape_unavailable` | Yes, once, with bounded delay |
| Invalid or missing Streamtape credentials/configuration | `streamtape_auth_error` / `streamtape_configuration_error` | No |
| Expired B2 presigned URL | `b2_url_expired` | Yes, once, with a newly generated URL |
| Provider rejects source/file | `streamtape_rejected` | No |
| Remote upload fails | `streamtape_upload_failed` | At most once more |
| Media is still processing | `media_not_ready` | Retry only after safety processing completes |

The creator studio lists retryable owned video assets from `media_assets` and only offers a retry when safety checks are complete and the attempt limit has not been reached. RLS limits that metadata read to the owner of the channel or an authorized platform administrator.

## Scheduling

`public.poll_streamtape_uploads()` uses an advisory transaction lock and processes a bounded batch per invocation. The configured schedule is every two minutes. The internal polling token is kept in Supabase Vault.

## Verification still required on the new project

- Confirm rotated Streamtape and B2 secrets are present without logging their values.
- Upload a consented synthetic video to private B2 and run Remote Upload.
- Observe polling through a persisted ready state.
- Verify playback for an authorized viewer and denial for a viewer without KYC or access.
- Confirm an unavailable provider error can be retried once and terminal auth/rejection errors cannot loop.
- Record the deploy and test outputs without publishing file identifiers, private paths or secret values.

No fresh real Streamtape cycle has been run against the new project because it currently has no media or Storage objects and the old project export is unavailable. Do not mark this integration production-certified or create its completion tag until these checks pass.
