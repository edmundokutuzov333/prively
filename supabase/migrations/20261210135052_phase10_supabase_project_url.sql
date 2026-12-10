-- Repoint asynchronous PostgreSQL workers after moving Prively to the Burlas project.
-- The original secret name is shared by media dispatch and Streamtape polling.
do $$
declare
  project_url_secret_id uuid;
begin
  select id into project_url_secret_id
  from vault.secrets
  where name = 'prively_project_url'
  limit 1;

  if project_url_secret_id is null then
    perform vault.create_secret(
      'https://tvkxbgmdwgnxpbzooddc.supabase.co',
      'prively_project_url',
      'Prively Supabase project URL for internal scheduled Edge Function calls.'
    );
  else
    perform vault.update_secret(
      secret_id => project_url_secret_id,
      new_secret => 'https://tvkxbgmdwgnxpbzooddc.supabase.co'
    );
  end if;
end
$$;
