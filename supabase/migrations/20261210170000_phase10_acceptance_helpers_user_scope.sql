create or replace function public.has_current_creator_terms(_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $function$
  select
    (
      coalesce(_uid = auth.uid(), false)
      or coalesce(auth.jwt() ->> 'role' = 'service_role', false)
    )
    and exists (
      select 1
      from public.creator_terms_acceptances cta
      join public.platform_settings ps
        on ps.key = 'legal.creator_terms_version'
       and cta.version = ps.value #>> '{}'
      where cta.user_id = _uid
    )
$function$;

create or replace function public.has_legal_acceptance(
  _uid uuid,
  _document_type text,
  _version text
)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $function$
  select
    (
      coalesce(_uid = auth.uid(), false)
      or coalesce(auth.jwt() ->> 'role' = 'service_role', false)
    )
    and exists (
      select 1
      from public.legal_acceptances
      where user_id = _uid
        and document_type = _document_type
        and version = _version
    )
$function$;
