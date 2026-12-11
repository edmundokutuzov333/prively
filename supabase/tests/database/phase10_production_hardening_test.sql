with checks as (
  select 'all_public_tables_rls' name,
    not exists(
      select 1
      from pg_class c
      join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='public'
        and c.relkind='r'
        and not c.relrowsecurity
    ) ok
  union all select 'all_public_tables_have_policies',
    not exists(
      select 1
      from pg_class c
      join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='public'
        and c.relkind='r'
        and (select count(*) from pg_policies p where p.schemaname='public' and p.tablename=c.relname)=0
    )
  union all select 'all_storage_buckets_private',
    not exists(select 1 from storage.buckets where public)
  union all select 'ledger_reconciles', coalesce(public.reconcile_ledger(),0)=0
  union all select 'wallet_nonnegative',
    not exists(select 1 from public.balances where account='wallet' and balance<0)
  union all select 'rate_limits_table_private',
    (select relrowsecurity from pg_class where oid='public.security_rate_limits'::regclass)
    and exists(select 1 from pg_policies where schemaname='public' and tablename='security_rate_limits' and policyname='security_rate_limits_client_deny')
    and not has_table_privilege('anon','public.security_rate_limits','SELECT')
    and not has_table_privilege('authenticated','public.security_rate_limits','SELECT')
  union all select 'rate_limit_triggers',
    exists(select 1 from pg_trigger where tgrelid='public.reports'::regclass and tgname='trg_phase10_report_rate_limit')
    and exists(select 1 from pg_trigger where tgrelid='public.topups'::regclass and tgname='trg_phase10_topup_rate_limit')
    and exists(select 1 from pg_trigger where tgrelid='public.payouts'::regclass and tgname='trg_phase10_payout_rate_limit')
    and exists(select 1 from pg_trigger where tgrelid='public.messages'::regclass and tgname='trg_phase10_message_rate_limit')
  union all select 'rate_limit_internal',
    not has_function_privilege('anon','public.phase10_assert_rate_limit(text,text,integer,integer)','EXECUTE')
    and not has_function_privilege('authenticated','public.phase10_assert_rate_limit(text,text,integer,integer)','EXECUTE')
  union all select 'critical_cron',
    exists(select 1 from cron.job where jobname='prively-reconcile-ledger' and active)
    and exists(select 1 from cron.job where jobname='prively-renew-subscriptions' and active)
    and exists(select 1 from cron.job where jobname='prively-release-earnings' and active)
    and exists(select 1 from cron.job where jobname='prively-refresh-analytics' and active)
    and exists(select 1 from cron.job where jobname='prively-refresh-rankings' and active)
  union all select 'media_security_contracts',
    to_regprocedure('public.can_view_post(uuid)') is not null
    and to_regprocedure('public.get_media_access(uuid)') is not null
  union all select 'financial_security_contracts',
    not has_function_privilege('authenticated','public.credit_topup(text,text,bigint,text)','EXECUTE')
    and to_regprocedure('public.request_payout(bigint,text,jsonb,text)') is not null
  union all select 'audit_append_only',
    exists(select 1 from pg_trigger where tgrelid='public.audit_log'::regclass and tgname='audit_log_immutable')
  union all select 'client_error_private',
    (select relrowsecurity from pg_class where oid='public.client_error_events'::regclass)
    and exists(select 1 from pg_policies where schemaname='public' and tablename='client_error_events' and policyname='client_error_events_client_deny')
    and not has_table_privilege('anon','public.client_error_events','SELECT')
  union all select 'production_gate_off',
    coalesce((select value='false'::jsonb from public.platform_settings where key='production.launch_enabled'),false)
  union all select 'external_launch_blockers_off',
    coalesce((select value='false'::jsonb from public.platform_settings where key='production.legal_reviewed'),false)
    and coalesce((select value='false'::jsonb from public.platform_settings where key='production.external_security_tested'),false)
    and coalesce((select value='false'::jsonb from public.platform_settings where key='production.backups_validated'),false)
  union all select 'phase7_regression_contract',
    to_regprocedure('public.send_message_v2(uuid,text,text,uuid,text)') is not null
    and to_regprocedure('public.start_call(uuid,text,text)') is not null
  union all select 'phase8_regression_contract',
    to_regprocedure('public.submit_report(text,uuid,text,text)') is not null
    and to_regprocedure('public.get_safety_incidents(integer)') is not null
  union all select 'phase9_regression_contract',
    to_regprocedure('public.create_custom_request(uuid,text,bigint,text)') is not null
    and to_regprocedure('public.create_auction_v2(uuid,text,text,bigint,bigint,timestamptz,timestamptz,uuid)') is not null
    and to_regprocedure('public.create_order_v2(jsonb,text,text,text,text)') is not null
  union all select 'anon_rpc_hardening',
    not has_function_privilege('anon','public.create_support_ticket(text,text,text,text)','EXECUTE')
    and not has_function_privilege('anon','public.get_support_queue(integer)','EXECUTE')
    and not has_function_privilege('anon','public.hide_creator_from_feed(uuid)','EXECUTE')
    and not has_function_privilege('anon','public.mute_user(uuid)','EXECUTE')
    and not has_function_privilege('anon','public.resolve_support_ticket(uuid,text,text)','EXECUTE')
    and not has_function_privilege('anon','public.show_creator_in_feed(uuid)','EXECUTE')
    and not has_function_privilege('anon','public.unmute_user(uuid)','EXECUTE')
    and has_function_privilege('authenticated','public.create_support_ticket(text,text,text,text)','EXECUTE')
    and has_function_privilege('authenticated','public.hide_creator_from_feed(uuid)','EXECUTE')
  union all select 'participant_consent_upload_contract',
    to_regprocedure('public.create_media_upload(uuid,text,text,bigint,text,text)') is null
    and to_regprocedure('public.create_media_upload(uuid,text,text,bigint,text,text,boolean)') is not null
    and not has_function_privilege('anon','public.create_media_upload(uuid,text,text,bigint,text,text,boolean)','EXECUTE')
    and has_function_privilege('authenticated','public.create_media_upload(uuid,text,text,bigint,text,text,boolean)','EXECUTE')
    and exists (
      select 1 from information_schema.columns
      where table_schema='public' and table_name='media_consents'
        and column_name in ('consent_type','metadata')
    )
  union all select 'worker_vault_url_uses_migrated_project',
    coalesce((select decrypted_secret='https://tvkxbgmdwgnxpbzooddc.supabase.co'
      from vault.decrypted_secrets where name='prively_project_url'),false)
  union all select 'rls_auth_uid_initplan_hardened',
    not exists (
      select 1 from pg_policies
      where schemaname = 'public'
        and (
          (qual ilike '%auth.uid()%'
            and qual not ilike '%( SELECT auth.uid()%'
            and qual not ilike '%(select auth.uid()%')
          or
          (with_check ilike '%auth.uid()%'
            and with_check not ilike '%( SELECT auth.uid()%'
            and with_check not ilike '%(select auth.uid()%')
        )
    )
  union all select 'follows_channel_index_not_duplicated',
    to_regclass('public.follows_channel_id_idx') is not null
    and to_regclass('public.follows_channel_idx') is null
  union all select 'health_contract',
    to_regprocedure('public.get_health_probe()') is not null

  union all select 'duplicate_admin_select_policies_removed',
    not exists (
      select 1
      from pg_policies duplicate
      join pg_policies canonical
        on canonical.schemaname = duplicate.schemaname
       and canonical.tablename = duplicate.tablename
       and canonical.roles = duplicate.roles
       and canonical.qual is not distinct from duplicate.qual
      where duplicate.schemaname = 'public'
        and duplicate.policyname = 'admin_read_all'
        and duplicate.cmd = 'SELECT'
        and (
          (canonical.policyname = 'admin_manage_all' and canonical.cmd = 'ALL')
          or (duplicate.tablename = 'balances'
            and canonical.policyname = 'balances_admin_read'
            and canonical.cmd = 'SELECT')
          or (duplicate.tablename = 'ledger_entries'
            and canonical.policyname = 'ledger_admin_read'
            and canonical.cmd = 'SELECT')
        )
    )
  union all select 'admin_manage_all_policies_preserved',
    (select count(*) = 19
     from pg_policies
     where schemaname = 'public'
       and tablename = any(array[
         'auto_replies','availability_slots','follows','hidden_from',
         'live_tickets','media_assets','point_events','poll_options',
         'poll_votes','polls','posts','ppv_purchases','profiles','receipts',
         'spend_limits','subscription_tiers','subscriptions','tips','wishlist'
       ])
       and policyname = 'admin_manage_all'
       and cmd = 'ALL'
       and roles = array['authenticated']::name[]
       and qual ilike '%private.is_platform_admin%'
       and with_check ilike '%private.is_platform_admin%')
  union all select 'specific_finance_admin_reads_preserved',
    not exists (
      select 1 from pg_policies
      where schemaname = 'public'
        and tablename in ('balances','ledger_entries')
        and policyname = 'admin_read_all'
    )
    and exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = 'balances'
        and policyname = 'balances_admin_read' and cmd = 'SELECT'
        and qual ilike '%private.is_platform_admin%'
    )
    and exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = 'ledger_entries'
        and policyname = 'ledger_admin_read' and cmd = 'SELECT'
        and qual ilike '%private.is_platform_admin%'
    )
  union all select 'reserved_handles_single_deny_policy',
    not exists (
      select 1 from pg_policies
      where schemaname = 'public'
        and tablename = 'reserved_handles'
        and policyname = 'prively_client_deny_reserved_handles'
    )
    and exists (
      select 1 from pg_policies
      where schemaname = 'public'
        and tablename = 'reserved_handles'
        and policyname = 'reserved_handles_deny_authenticated'
        and cmd = 'ALL'
        and roles = array['anon','authenticated']::name[]
        and qual = 'false'
        and with_check = 'false'
    )

)
select *,
  (select count(*) from checks where not ok) as failed_checks,
  (select count(*) from checks) as total_checks
from checks;