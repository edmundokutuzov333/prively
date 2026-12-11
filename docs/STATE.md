# Prively STATE

Updated: 2026-12-11

## Current Supabase and release state

- The active project is `prively` in organization Burlas. All 263 repository migrations are registered; 136 of 136 public tables have RLS; all four Storage buckets are private; all 36 Edge Functions are active.
- The new project contains 0 Auth users, 0 `media_assets` rows and 0 Storage objects. The schema and functions were migrated; business records and files from the previous Supabase project were not.
- The previous Supabase project is not visible to the connected account. Its Auth, database and Storage data remain unavailable until access or a complete export is provided.
- `production.launch_enabled=false` and `wallet.production_enabled=false`. CAPTCHA and leaked-password protection still require provider configuration.
- Tip commission is confirmed at 10%. Live server settings and Creator Terms v1.0.0 agree; the older 20% tip proposal is superseded.
- The user deferred Vercel deployment. No public frontend URL is configured; the production browser smoke step is skipped.
- Main contains the bounded Streamtape retry and creator-studio queue fix. CI passed 154 E2E/accessibility checks (one skipped) and 13 Edge Function contract checks. The new Supabase runtime already has the Streamtape changes deployed: live snapshots for streamtape-remote-upload v3, streamtape-check-status v2, and get-video-playback-url v2 exactly match the corresponding files in main (verified 2026-12-11). No fresh real-media cycle has passed because the new project has no media and the previous project remains inaccessible.

## Historical phase snapshots

The phase notes below were last written on 2026-10-01 against the previous Supabase project. Their references to production deployments, populated assets or older migration totals are historical evidence, not verification of the new project. The previous Supabase project remains inaccessible to the connected account.

---

## Fase 1
Status: IMPLEMENTED / FINAL CI GATE PENDING

The protected-role/profile foundation is present on main and applied to the production Supabase project.

Acceptance proof is tracked in:
- docs/reports/fase-1-identity-roles.md
- supabase/tests/database/phase1_identity_roles_kyc_test.sql

## Fase 2
Status: IMPLEMENTED / FINAL CI VERIFICATION PENDING

The manual KYC flow, reviewer guard, protected weekly-volume metric and protected status detail are implemented on main and the required Supabase migrations are applied to production.

Acceptance proof is tracked in:
- docs/reports/fase-2-kyc.md
- supabase/tests/database/phase2_kyc_test.sql

Open gates:
- O código da Fase 2 está implementado e o CI final está em verificação no commit actual.
- O teste HTTP local do bucket privado está coberto no CI; prova directa em produção permanece pendente porque o bucket não tem objectos reais.
- Production Vercel project remains NOT VERIFIED.
- Supabase staging project is still missing for restore drill.


## Fase 3
Status: IMPLEMENTED / FINAL CI VERIFICATION PENDING

A criação e gestão de canal foi corrigida no backend e frontend:
- `channels.is_seed` aplicado.
- criação de canal exclusivamente via `create_creator_channel(text,text,text)`.
- INSERT directo por `authenticated` removido.
- policy legada `channels_read` removida.
- validação de handle com RPC e debounce de 400 ms.
- mensagens específicas de erro e estados adicionados em pt-MZ/en/fr.
- canal sintético `criadora_test` marcado como `is_seed=true` em produção.

Acceptance proof:
- docs/reports/fase-3-canal.md
- supabase/tests/database/phase3_channel_creation_test.sql
- supabase/tests/database/phase3_channel_seed_visibility_test.sql

Open gates:
- suites CLI/CI da Fase 3 ainda não foram executadas nesta sessão.
- typecheck/lint/unit/build não foram executados nesta sessão.
- publicação Vercel correcta continua sem verificação no ambiente ligado.

## Fase 4
Status: IMPLEMENTED / FINAL CI VERIFICATION PENDING

Carteira e livro-razão:
- schema financeiro existente reutilizado, sem recriação;
- get_my_balances() implementado e protegido;
- balances publicado no supabase_realtime;
- escrita directa em ledger_entries e balances sem privilégios para authenticated;
- admin_manage_all removida de balances;
- /carteira ligado a dados reais e Realtime;
- estados de carregamento, erro e recuperação implementados;
- i18n pt-MZ/en/fr actualizado;
- suite phase4_ledger_test.sql reforçada e adicionada ao CI;
- reconcile_ledger() em produção = 0.

Acceptance proof:
- docs/reports/fase-4-ledger.md
- supabase/tests/database/phase4_ledger_test.sql

Open gates:
- suite local/CI completa ainda não executada nesta sessão por falha de resolução DNS de github.com no runner disponível;
- build Vercel de produção não certificada neste ciclo.

## Fase 5
Status: IMPLEMENTED / FINAL CI VERIFICATION PENDING

Recarga de carteira:
- topups e payment_webhook_events hardened contra escrita directa por authenticated;
- create_topup_intent() com idempotência, KYC, flag de produção e limites server-side;
- credit_topup() protegido contra amount mismatch e pagamento de topups terminais;
- expire_pending_topups() mantido a cada 10 minutos;
- topups adicionado ao supabase_realtime;
- /carteira ligado a Realtime de balances e topups;
- retry real para failed/expired/cancelled;
- provider adapter manual e fail-closed enquanto PaySuite estiver UNVERIFIED;
- payments-create-topup ACTIVE v35;
- payments-webhook ACTIVE v34;
- suite phase5_topup_test.sql e teste do provider adicionados ao CI.

Production verification:
- wallet.production_enabled=false;
- topups=0 linhas;
- direct DML privileges para authenticated removidos;
- topups em supabase_realtime;
- reconcile_ledger()=0.

Acceptance proof:
- docs/reports/fase-5-topup.md
- supabase/tests/database/phase5_topup_test.sql
- supabase/functions/_shared/payment-provider.test.ts

Open gates:
- testes CLI/CI/typecheck/lint/build ainda não executados nesta sessão;
- PaySuite/sandbox permanece UNVERIFIED;
- Vercel production build continua não certificada;
- migration reconciliation 0.6 continua aberta.

## Fase 6
Status: IMPLEMENTED / FINAL CI VERIFICATION IN PROGRESS

Motor de gasto:
- spend_on_channel() público para authenticated, com _spend_on_channel() interno;
- idempotência por owner_id + _idem;
- commission_rate() alimentado por platform_settings;
- assert_spend_limit() aplicado antes do débito;
- wallet protegido por SELECT FOR UPDATE;
- lançamentos wallet + creator_pending + platform_revenue balanceados;
- hold_hours configurável, actualmente 72h;
- release_due_earnings() activo a cada 15 minutos;
- índice único parcial em ledger_entries.release_source_id;
- escrow release filtering corrigido para source_type + source_id;
- erros financeiros ligados a i18n;
- fluxo PPV com insufficient_funds e atalho para /carteira;
- suite phase6_spend_engine_test.sql adicionada ao CI.

Production verification:
- migration 20261001123000_phase6_spend_engine_runtime_hardening aplicada;
- release_source unique index presente;
- cron prively-release-earnings activo;
- authenticated só executa spend_on_channel, não o motor interno;
- commission_rate não é executável por authenticated;
- reconcile_ledger() = 0;
- ledger_rows = 0;
- wallet_negative_rows = 0.

Acceptance proof:
- docs/reports/fase-6-spend-engine.md
- supabase/tests/database/phase6_spend_engine_test.sql
- scripts/concurrency-spend.mjs

Open gates:
- Prively CI no commit e005bc2aab6b620beefeec1321bc23e5da42c729 ainda em execução;
- bloqueador transversal 0.6 de reconciliação de migrações continua aberto;
- Vercel production build não certificada.


## Fase 7
Status: IMPLEMENTED / FINAL CI CERTIFICATION PENDING

Publicação de conteúdo com visibilidade granular:
- content_consents criado com RLS, unicidade por post e trigger imutável;
- attest_post_content_consent() criado para persistir a declaração de maiores de 18 anos e consentimento;
- publish_post() exige consentimento antes de qualquer publicação;
- publish_scheduled_posts() ignora posts agendados sem consentimento;
- DML directo por authenticated em posts removido; a escrita passa pelo RPC de conteúdo;
- /estudio/conteudo passou a persistir consentimento e suporta publicação imediata ou agendada;
- visibilidade private exposta no formulário e bloqueada no servidor para qualquer utilizador que não seja a proprietária;
- i18n pt-MZ/en/fr actualizado;
- suite phase7_content_publication_test.sql criada com 30 assertions;
- suite adicionada ao CI.

Production verification:
- migration 20261001150000_phase7_content_publication_contract aplicada;
- content_consents em produção = 0 linhas após prova transaccional rollback;
- posts INSERT/UPDATE/DELETE por authenticated = false;
- prively-publish-posts activo a cada minuto;
- publish_post() e publish_scheduled_posts() contêm a guarda de consentimento;
- reconcile_ledger() = 0;
- prova transaccional real passou: consentimento obrigatório, PPV sem preço bloqueado e scheduled invisível antes de publish_at.

Acceptance proof:
- docs/reports/fase-7-content-publication.md
- supabase/tests/database/phase7_content_publication_test.sql

Open gates:
- CI completo / supabase test db ainda não certificado como verde nesta execução;
- bloqueador transversal 0.6 de reconciliação de migrações continua aberto;
- Vercel production project continua não certificado;
- smoke E2E de produção continua com o problema de selector de autenticação já existente em /entrar.
- Fase 8 não inicia antes de estes gates serem resolvidos.



## Fase 8
Status: IMPLEMENTED / HARDENED / FINAL CERTIFICATION PENDING

Entrega segura de media:
- trio certificado `get-media-url` / `create-media-upload` / `get-video-playback-url` não foi alterado;
- produção confirmou ACTIVE v39 / v13 / v11, com JWT obrigatório;
- `get_media_access()` usa `can_view_post()` e agora exige derivados seguros para acesso não-owner/admin;
- `refresh_media_processing_status()` corrigido para remover o fast-path de vídeo que permitia `ready` sem thumbnail, watermark, HLS e Streamtape pronto;
- RLS de `media_assets` e `media_access_logs` activa;
- `refresh_media_processing_status()` executável apenas por service_role;
- suite existente `phase8_media_delivery_verification_test.sql` mantida;
- suite nova `phase8_media_security_test.sql` com 21 assertions adicionada ao CI;
- ADR-012 registado em `docs/decisions.md`.

Production verification:
- migration `20261001170000_phase8_media_derivative_readiness_fix` aplicada;
- o único asset de vídeo activo tinha `streamtape_status='ready'`, mas não tinha thumbnail/watermark/HLS; a correcção mudou o estado de `ready` para `failed` por falta de derivados/processor;
- media activos: 1; vídeos activos: 1; vídeos activos `ready`: 0;
- thumbnails derivadas activas: 0; watermarks derivadas activas: 0;
- `reconcile_ledger()=0`;
- nenhuma alteração foi feita às três Edge Functions certificadas.

Acceptance / open gates:
- Secret `MEDIA_BACKEND=b2`: UNVERIFIED directamente; runtime efectivo observado é B2.
- CORS B2 no painel/API: UNVERIFIED.
- staging Supabase: inexistente; transição de vídeo novo end-to-end UNVERIFIED.
- processor externo de media: não configurado no asset activo; thumbnail/watermark jobs bloqueados com `processor_not_configured`.
- CI completo ainda não certificado.
- Vercel e blockers 0.6/0.7 continuam abertos.
- Fase 9 não inicia.


## Fase 9
Status: IMPLEMENTED / FINAL CI CERTIFICATION PENDING

Assinaturas por níveis:
- migration forward-only efectiva `202609...` mantida intacta;
- RLS e grants de subscrições confirmados em produção;
- tiers e subscrições sem dados comerciais fictícios;
- `reconcile_ledger()=0`.

## Fase 10
Status: IMPLEMENTED / TRANSVERSAL GATE CERTIFICATION PENDING

- RPC PPV endurecido em produção e preservado em migration forward-only.
- `ppv_purchases` com RLS e acesso directo cliente read-only.
- Suite `phase10_ppv_test.sql` adicionada ao CI canónico e native.
- `/compras` unificado para PPV + subscrições, ordenação por data e recibo PDF.
- i18n pt-MZ/en/fr e erros PPV fechados.
- Commit: `0ca81f07c637874d8cd9d9ac04c9543166e5589d`.

Pronto para certificação final: não, porque 0.6/0.7/Vercel/Fase 8 ainda não estão verdes.

 
## Fase 11
Status: IMPLEMENTED / RUNTIME HARDENING APPLIED / CI CERTIFICATION PENDING

Chat em tempo real, regras de DM e privacidade:
- migration forward-only `20261001164200_phase11_chat_privacy_runtime_contract` aplicada em produção;
- blocks limitado a gestão própria e sem políticas administrativas genéricas;
- messages, message_attachments e message_locked_content protegidos por membership + bloqueio bilateral;
- create_conversation() endurecido para age verification, auto-conversa, bloqueio, dm_mode=off e dm_mode=subscribers;
- send_message() legado revogado para authenticated; send_message_v2/send_message_guarded permanecem como caminhos protegidos;
- bucket `prively-chat` continua privado;
- `chat-attachment-upload-url` ACTIVE v33 e `chat-attachment-url` ACTIVE v34;
- aviso de privacidade já presente no ecrã de chat;
- Realtime de messages permanece publicado e o frontend usa filtro por conversation_id;
- prova transaccional remota de bloqueio passou sem criar mensagem;
- suite `supabase/tests/database/phase11_chat_privacy_test.sql` foi tornada auto-contida, com utilizadores temporários e rollback, e entrou no CI canónico e native;
- ADR-015 registado em `docs/decisions.md` para manter chat em Supabase Storage separado do media B2.

Acceptance proof:
- docs/reports/fase-11-chat.md
- supabase/tests/database/phase11_chat_privacy_test.sql

Open gates:
- execução integral do CI final do commit da Fase 11 ainda não é observável através do wrapper GitHub ligado nesta sessão;
- E2E real de duas sessões WebSocket ainda não executado;
- bloqueadores transversais 0.6, 0.7, Vercel e certificação final da Fase 8 continuam abertos.
## Fase 12
Status: IMPLEMENTED / RUNTIME VERIFIED / CI CERTIFICATION PENDING

Descoberta real e seguir:
- migration `20261001145322_phase12_discovery_runtime_contract` aplicada em produção;
- `discover_channels()` implementa descoberta server-side por handle, display_name, city, bairro e province;
- `channels.is_seed=true` e owners com status diferente de `active` são excluídos no servidor;
- canais escondidos e pares bilateralmente bloqueados também são excluídos;
- `follower_count` e `is_following` são calculados no backend;
- `/descobrir` actualizado com filtro de bairro, loading, erro, vazio com acção e refresh;
- seguir/deixar seguir usa os RPCs protegidos existentes e actualiza o estado local sem reload;
- `authenticated` já não tem INSERT/UPDATE/DELETE directo em `follows`;
- traduções Phase 12 adicionadas a pt-MZ/en/fr;
- ADR-016 registado.

Acceptance proof:
- docs/reports/fase-12-discovery.md
- supabase/tests/database/phase12_discovery_test.sql

Production verification:
- smoke transaccional real passou no Supabase;
- pesquisa por handle, filtro de localização, seed exclusion, owner inactive exclusion e ciclo follow/unfollow passaram;
- rollback deixou `p12_channels=0`, `p12_profiles=0`, `p12_follows=0`.

Open gates:
- execução pgTAP/local CI da suite Phase 12 ainda não observada;
- typecheck/lint/build da árvore completa não executados nesta sessão por falha de DNS para github.com no runner local;
- workflow dedicado `.github/workflows/phase12-discovery.yml` criado e versionado; executa rebuild local Supabase + suite pgTAP da Fase 12; run GitHub ainda não é observável nesta sessão;
- 0.6, 0.7, Vercel e certificação final da Fase 8 continuam abertos.
## Gate transversal 2026-10-01

- CI Phase 9: a lista de suites SQL foi corrigida no commit `8c1544dca2232ef32922a35463fe971c7f03ec09`. O run push correspondente não é observável através do conector GitHub ligado nesta sessão, portanto não é marcado como verde.
- 0.6: snapshot remoto real contém 220 migrations; os 10 nomes lógicos duplicados encontrados são históricos e allowlisted. Nenhuma migration aplicada foi editada ou apagada. A certificação final depende do CI actual.
- 0.7: `scripts/backup-db.mjs` e `.github/workflows/backup.yml` estão versionados. O script usa o bucket dedicado `B2_BACKUP_BUCKET`. Restore drill continua bloqueado sem staging Supabase.
- Vercel: a equipa ligada não contém um projecto `prively`. Não foi criado deployment alternativo.
- Fase 8: as três Edge Functions de media estão activas nas versões 39, 13 e 11 e o readiness fail-closed está aplicado. Secret B2, CORS externo e vídeo novo em staging continuam sem evidência operacional.
- Fase 10: implementação fechada na main; certificação final permanece dependente dos gates 0.6, 0.7, Vercel e Fase 8.

## Fase 13
Status: IMPLEMENTED / RUNTIME VERIFIED / CI CERTIFICATION PENDING

Denúncias, moderação e botão de pânico:
- migration forward-only `20261001150231_phase13_safety_runtime_contract` aplicada em produção;
- `reports`, `panic_events`, `trusted_contacts` e `audit_log` foram reutilizados do modelo já existente da Fase 8, sem duplicação;
- `create_panic_event(boolean,uuid)` endurecido com autenticação e validação server-side da localização;
- DML directo por `authenticated` em `reports` e `panic_events` revogado;
- `trigger-panic` ACTIVE v1 com JWT obrigatório, encadeando criação do incidente e `safety-alert-dispatch`;
- `CreatorPanicButton` persistente montado no `WorkspaceLayout` de criadora;
- estados idle/busy/success/error e i18n pt-MZ/en/fr;
- suite `supabase/tests/database/phase13_safety_test.sql` com 16 assertions;
- workflow dedicado `.github/workflows/phase13-safety.yml`;
- ADR-017 e relatório `docs/reports/fase-13-safety.md` registados.

Production verification:
- RPCs de denúncia e pânico executados numa transacção real;
- `report_created` e `panic_event_created` confirmados no `audit_log`;
- grants de RPC e bloqueio de DML directo confirmados;
- rollback deixou 0 fixtures persistentes;
- `trigger-panic` confirmado ACTIVE v1 em produção.

Acceptance:
- denúncia auditada: ✓;
- pânico persistido e dispatcher encadeado: ✓ por contrato e prova do RPC; invocação live da Edge Function não executada para evitar efeitos laterais;
- botão persistente em `/estudio`: ✓.

Open gates:
- CI GitHub da Fase 13 não observável através do conector disponível nesta sessão; não marcado como verde;
- pgTAP não executado directamente em produção porque a extensão não está instalada;
- provider externo SMS/safety continua não configurado ou UNVERIFIED;
- 0.6, 0.7, Vercel e certificação final da Fase 8 continuam abertos.

## Fase 14
Status: IMPLEMENTED / RUNTIME VERIFIED / CI CERTIFICATION PENDING

Levantamentos, ganhos e admin essencial:
- migration `20261001150929_phase14_payouts_earnings_admin_contract` aplicada;
- migration `20261001151226_phase14_admin_storage_runtime_fix` aplicada;
- runtime de `request_payout` existente preservado: KYC, termos, MFA AAL2 recente, idempotência, `FOR UPDATE`, hold em `creator_available` + `escrow`;
- DML directo por `authenticated` em `payouts` revogado;
- `get_creator_earnings_summary()` criado para agregações reais sobre ledger/payouts;
- `/estudio/ganhos` passou a mostrar ganhos acumulados e levantamentos pedidos reais;
- `get_admin_storage_status()` criado com controlo server-side admin + AAL2;
- `/admin/storage` criado e protegido por `AdminGuard`;
- B2, Streamtape e backups são apresentados a partir de dados reais;
- suite `supabase/tests/database/phase14_payouts_admin_test.sql` criada;
- workflow `.github/workflows/phase14-finance-admin.yml` criado;
- ADR-018 e relatório `docs/reports/fase-14-payouts-admin.md` registados.

Production verification:
- payouts INSERT/UPDATE/DELETE por authenticated = false;
- audit_log UPDATE/DELETE por authenticated = false;
- audit_log immutable trigger presente;
- request_payout, earnings summary e admin storage RPCs executáveis por authenticated;
- request_payout confirmado por definição com `FOR UPDATE` e idempotency key;
- media B2 activos = 1;
- tamanho registado B2 = 2092 bytes;
- falhas Streamtape >1h = 0;
- backup_runs = 0;
- não existe backup confirmado em produção neste momento.

Open gates:
- CI Fase 14 não observado nesta sessão;
- pgTAP não executado directamente em produção;
- restore drill continua bloqueado pelo gate 0.7 sem staging confirmado;
- cron `prively-backup-db` não observado no pg_cron de produção;
- 0.6, 0.7, Vercel e certificação final da Fase 8 continuam abertos.

