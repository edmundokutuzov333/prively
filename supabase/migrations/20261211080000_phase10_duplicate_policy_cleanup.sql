-- Remove only behavior-identical permissive policies. PostgreSQL ORs
-- permissive policies together, so duplicate predicates add planning work
-- without granting a different set of rows.
do $$
declare
  r record;
begin
  for r in
    select duplicate.tablename, duplicate.policyname
    from pg_policies duplicate
    where duplicate.schemaname = 'public'
      and duplicate.policyname = 'admin_read_all'
      and duplicate.cmd = 'SELECT'
      and (
        exists (
          select 1
          from pg_policies canonical
          where canonical.schemaname = duplicate.schemaname
            and canonical.tablename = duplicate.tablename
            and canonical.policyname = 'admin_manage_all'
            and canonical.cmd = 'ALL'
            and canonical.roles = duplicate.roles
            and canonical.qual is not distinct from duplicate.qual
        )
        or (
          duplicate.tablename = 'balances'
          and exists (
            select 1 from pg_policies canonical
            where canonical.schemaname = duplicate.schemaname
              and canonical.tablename = duplicate.tablename
              and canonical.policyname = 'balances_admin_read'
              and canonical.cmd = 'SELECT'
              and canonical.roles = duplicate.roles
              and canonical.qual is not distinct from duplicate.qual
          )
        )
        or (
          duplicate.tablename = 'ledger_entries'
          and exists (
            select 1 from pg_policies canonical
            where canonical.schemaname = duplicate.schemaname
              and canonical.tablename = duplicate.tablename
              and canonical.policyname = 'ledger_admin_read'
              and canonical.cmd = 'SELECT'
              and canonical.roles = duplicate.roles
              and canonical.qual is not distinct from duplicate.qual
          )
        )
      )
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;

  if exists (
    select 1
    from pg_policies duplicate
    join pg_policies canonical
      on canonical.schemaname = duplicate.schemaname
     and canonical.tablename = duplicate.tablename
     and canonical.cmd = duplicate.cmd
     and canonical.roles = duplicate.roles
     and canonical.qual is not distinct from duplicate.qual
     and canonical.with_check is not distinct from duplicate.with_check
    where duplicate.schemaname = 'public'
      and duplicate.tablename = 'reserved_handles'
      and duplicate.policyname = 'prively_client_deny_reserved_handles'
      and canonical.policyname = 'reserved_handles_deny_authenticated'
  ) then
    drop policy prively_client_deny_reserved_handles on public.reserved_handles;
  end if;
end
$$;
