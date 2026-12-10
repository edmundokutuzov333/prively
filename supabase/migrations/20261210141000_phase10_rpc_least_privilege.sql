-- Keep internal trigger functions private and require an authenticated actor for RPCs.
revoke all on function public.accept_communication_privacy(text,text) from public, anon;
grant execute on function public.accept_communication_privacy(text,text) to authenticated;

revoke all on function public.guard_wallet_production() from public, anon, authenticated;

revoke all on function public.send_message_guarded(uuid,text,text,uuid,text) from public, anon;
grant execute on function public.send_message_guarded(uuid,text,text,uuid,text) to authenticated;

revoke all on function public.set_public_feature_flag(text,boolean) from public, anon;
grant execute on function public.set_public_feature_flag(text,boolean) to authenticated;

alter function public.ledger_immutable()
  set search_path = pg_catalog, public;
