begin;

select set_config('app.internal_write','on',true);

insert into auth.users(id,aud,role,email,encrypted_password,raw_user_meta_data)
values
  ('f1000000-0000-0000-0000-000000000001','authenticated','authenticated','phase10-scope-a@example.test','test','{}'::jsonb),
  ('f1000000-0000-0000-0000-000000000002','authenticated','authenticated','phase10-scope-b@example.test','test','{}'::jsonb)
on conflict(id) do nothing;

insert into public.creator_terms_acceptances(user_id,version,source,declarations)
select u.id,ps.value #>> '{}','native-security-test','{}'::jsonb
from auth.users u
cross join public.platform_settings ps
where u.id in (
  'f1000000-0000-0000-0000-000000000001',
  'f1000000-0000-0000-0000-000000000002'
)
and ps.key='legal.creator_terms_version'
on conflict(user_id,version) do nothing;

insert into public.legal_acceptances(user_id,document_type,version,source)
values
  ('f1000000-0000-0000-0000-000000000001','terms','1.0','native-security-test'),
  ('f1000000-0000-0000-0000-000000000002','terms','1.0','native-security-test')
on conflict(user_id,document_type,version) do nothing;

select set_config('app.internal_write','off',true);

select plan(15);

select is(
  count(*)::integer,
  0,
  'all SECURITY DEFINER public functions pin search_path to public, pg_temp'
)
from pg_proc p
join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public'
  and p.prosecdef
  and coalesce(p.proconfig::text, '') not like '%search_path=public, pg_temp%';

select is(
  count(*)::integer,
  0,
  'all public base tables have RLS enabled'
)
from pg_class c
join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public'
  and c.relkind in ('r','p')
  and not c.relrowsecurity;

select is(
  count(*)::integer,
  0,
  'all public base tables have at least one RLS policy'
)
from pg_class c
join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public'
  and c.relkind in ('r','p')
  and not exists(
    select 1
    from pg_policies p
    where p.schemaname='public'
      and p.tablename=c.relname
  );

select ok(
  to_regprocedure('public.purchase_ppv(uuid,text)') is not null
  and has_function_privilege('authenticated','public.purchase_ppv(uuid,text)','EXECUTE')
  and not has_function_privilege('anon','public.purchase_ppv(uuid,text)','EXECUTE'),
  'purchase_ppv exists with authenticated-only execute'
);

select ok(
  (select relrowsecurity from pg_class where oid='public.ppv_purchases'::regclass)
  and has_table_privilege('authenticated','public.ppv_purchases','SELECT')
  and not has_table_privilege('authenticated','public.ppv_purchases','INSERT')
  and not has_table_privilege('authenticated','public.ppv_purchases','UPDATE')
  and not has_table_privilege('authenticated','public.ppv_purchases','DELETE')
  and exists(
    select 1 from pg_policies
    where schemaname='public'
      and tablename='ppv_purchases'
      and policyname='ppv_parties'
      and cmd='SELECT'
  ),
  'ppv_purchases is RLS-protected, buyer-readable and client-write protected'
);

select ok(
  pg_get_functiondef('public.purchase_ppv(uuid,text)'::regprocedure) like '%pg_advisory_xact_lock%'
  and pg_get_functiondef('public.purchase_ppv(uuid,text)'::regprocedure) like '%_spend_on_channel%'
  and pg_get_functiondef('public.purchase_ppv(uuid,text)'::regprocedure) like '%existing_purchase%'
  and pg_get_functiondef('public.purchase_ppv(uuid,text)'::regprocedure) like '%ppv_not_available%',
  'purchase_ppv has serialized server-side purchase protection'
);

select ok(
  (pg_get_functiondef('public.can_view_post(uuid)'::regprocedure) like '%ppv_purchases%'
     or pg_get_functiondef('public.can_view_post(uuid,uuid)'::regprocedure) like '%ppv_purchases%')
  and exists(
    select 1 from pg_proc
    where pronamespace='public'::regnamespace
      and proname='_spend_on_channel'
      and pg_get_functiondef(oid) like '%create_financial_receipt%'
  ),
  'PPV visibility and receipt creation are wired into existing contracts'
);

select ok(
  not has_function_privilege('anon','public.accept_communication_privacy(text,text)','EXECUTE')
  and has_function_privilege('authenticated','public.accept_communication_privacy(text,text)','EXECUTE')
  and not has_function_privilege('anon','public.guard_wallet_production()','EXECUTE')
  and not has_function_privilege('authenticated','public.guard_wallet_production()','EXECUTE')
  and not has_function_privilege('anon','public.send_message_guarded(uuid,text,text,uuid,text)','EXECUTE')
  and has_function_privilege('authenticated','public.send_message_guarded(uuid,text,text,uuid,text)','EXECUTE')
  and not has_function_privilege('anon','public.set_public_feature_flag(text,boolean)','EXECUTE')
  and has_function_privilege('authenticated','public.set_public_feature_flag(text,boolean)','EXECUTE')
  and not has_function_privilege('anon','public.get_public_feature_flags()','EXECUTE'),
  'sensitive SECURITY DEFINER calls are role-scoped and public flags remain intentionally readable'
);

select ok(
  exists (
    select 1 from pg_proc
    where oid='public.ledger_immutable()'::regprocedure
      and coalesce(proconfig::text,'') like '%search_path=pg_catalog, public%'
  ),
  'ledger immutability trigger pins its search path'
);

select ok(
  has_function_privilege('authenticated','public.has_current_creator_terms(uuid)','EXECUTE')
  and not has_function_privilege('anon','public.has_current_creator_terms(uuid)','EXECUTE')
  and has_function_privilege('authenticated','public.has_legal_acceptance(uuid,text,text)','EXECUTE')
  and not has_function_privilege('anon','public.has_legal_acceptance(uuid,text,text)','EXECUTE'),
  'acceptance status helpers remain available only to authenticated users and service role'
);

set local role authenticated;
select set_config('request.jwt.claim.sub','f1000000-0000-0000-0000-000000000001',true);
select set_config('request.jwt.claim.role','authenticated',true);
select set_config('request.jwt.claims',json_build_object(
  'sub','f1000000-0000-0000-0000-000000000001',
  'role','authenticated',
  'aud','authenticated',
  'aal','aal1'
)::text,true);

select is(
  public.has_legal_acceptance('f1000000-0000-0000-0000-000000000002','terms','1.0'),
  false,
  'a user cannot inspect another account legal acceptance status'
);

select is(
  public.has_current_creator_terms('f1000000-0000-0000-0000-000000000002'),
  false,
  'a user cannot inspect another account creator terms status'
);

select is(
  public.has_legal_acceptance('f1000000-0000-0000-0000-000000000001','terms','1.0'),
  true,
  'a user can check their own legal acceptance status'
);

select is(
  public.has_current_creator_terms('f1000000-0000-0000-0000-000000000001'),
  true,
  'a user can check their own creator terms status'
);

reset role;
set local role service_role;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claim.role','service_role',true);
select set_config('request.jwt.claims',json_build_object(
  'role','service_role',
  'aud','authenticated'
)::text,true);

select is(
  public.has_legal_acceptance('f1000000-0000-0000-0000-000000000002','terms','1.0'),
  true,
  'trusted service role can check a target account acceptance'
);

reset role;
select * from finish();
rollback;
