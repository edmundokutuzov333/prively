# Production Security Exceptions

This file records advisor findings that are intentionally not represented as launch blockers.

## SECURITY DEFINER RPCs

Prively uses SECURITY DEFINER for server-side domain boundaries where the browser must request a controlled mutation or read without receiving direct table access. Examples include financial operations, content authorization, moderation, safety, business transactions and creator tools.

These functions are required by the architecture in the definitive specification. The hardening requirement is not that every SECURITY DEFINER disappears; it is that they use a fixed search_path, validate auth.uid() and role/ownership, and keep internal helpers non-executable by client roles.

The 2026-12-10 Supabase advisor reports 191 authenticated-executable SECURITY DEFINER functions and one anon-executable function. Live verification confirms the anon function is `get_public_feature_flags()`; the Phase 10 migration revoked anon access to the guarded privacy, messaging and feature-flag mutation RPCs, revoked client execution of the wallet trigger helper, and fixed the `ledger_immutable` search_path. Migration 20261210170000_phase10_acceptance_helpers_user_scope.sql binds has_current_creator_terms(_uid) and has_legal_acceptance(_uid, ...) to auth.uid() for authenticated callers while preserving trusted service-role checks; Phase 10 regressions prove cross-account status is not disclosed. The other authenticated functions still require per-function authorization review. Internal helpers are revoked from anon/authenticated where they are not client contracts.

## Multiple permissive RLS policies

The remaining multiple_permissive_policies warnings come mainly from the historical Control Room model where an admin policy coexists with a domain policy on the same table. Removing these policies blindly would remove legitimate Control Room access.

Sensitive private surfaces were hardened separately in Fases 7 to 10. The phase10 native regression suite verifies that every public table has RLS, every public table has explicit policy coverage, and sensitive media/financial contracts remain server-side.

The remaining debt should be reduced by a future RBAC policy consolidation migration that merges equivalent admin and domain predicates without changing access semantics.

## Extension in public

The current target advisor reports two extensions in `public`: `citext` and `pg_net`. `citext` backs domain columns and requires a coordinated type/schema migration to move. `pg_net` is also still in `public`; its relocation has not been tested.

## Leaked password protection

The Supabase Auth Attack Protection panel on the current target confirms leaked-password protection is disabled and directs the operator to configure the email provider. CAPTCHA protection is also disabled. These are open launch blockers, not repository-only settings, and have not been represented as solved in code.


## Current Supabase advisor snapshot (2026-12-10)

Security: `extension_in_public` 2, `anon_security_definer_function_executable` 1, and `authenticated_security_definer_function_executable` 191. Performance warnings: `auth_rls_initplan` 0, `multiple_permissive_policies` 64, and `duplicate_index` 0. Performance informational findings: `unindexed_foreign_keys` 60 and `unused_index` 139. The health advisor returned no findings. These are the latest counts from the new project; the README lists which items remain under review.

## Performance informational findings

The 2026-12-10 migration run rechecked the target after correcting nine policies and one duplicate index. Direct auth.uid() policy findings are now zero; Phase 12's named follow-count index remains present.

Unindexed foreign keys and unused indexes are tracked separately from security blockers. Some indexes belong to newly introduced domains with little or no production traffic. Removing them prematurely can regress the intended access paths.

The production gate therefore requires the security-critical checks to pass while keeping external and performance maintenance visible in the Control Room and README.
