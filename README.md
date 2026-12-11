# Prively

O teu Privê digital.

Prively está a ser construída como uma plataforma de produção para criadoras adultas, conteúdo protegido, interacção social, privacidade, segurança e monetização em Moçambique.

## Regra de desenvolvimento

A branch de integração e produção do código é main. Todas as alterações desta fase foram executadas directamente em main. Não são criadas branches de trabalho para a construção normal da plataforma.

A documentação funcional anexada ao projecto é a fonte de verdade para arquitectura, segurança, UX, conteúdo e critérios de aceitação. fileciteturn0file0L288-L322

## Estado operacional verificado em 11/12/2026

- O main está no commit cc373583. O fix de código 9cd8099 foi validado no CI: 154 verificações E2E/acessibilidade passaram (1 ignorada) e os 13 testes de contrato Edge passaram. O CI do commit actual 48735353366 também concluiu com sucesso as três jobs de qualidade/build, database/E2E e contrato Edge. CI de código: https://github.com/edmundokutuzov333/prively/actions/runs/48733575009 ; CI actual: https://github.com/edmundokutuzov333/prively/actions/runs/48735353366
- O smoke actual 48735353307 terminou com sucesso, mas ignorou o browser porque PRIVELY_PRODUCTION_URL não está configurado; não valida navegação num frontend publicado. https://github.com/edmundokutuzov333/prively/actions/runs/48735353307
- O projecto Supabase activo é `prively` (`tvkxbgmdwgnxpbzooddc`, região `eu-west-1`, PostgreSQL 17). A ligação GitHub está confirmada para `edmundokutuzov333/prively`, branch de produção `main`, com aplicação de migrations de produção activa.
- As **263 migrations** do repositório estão registadas no projecto. O backend tem 136 tabelas públicas e todas têm RLS; os 4 buckets de Storage são privados; as 36 Edge Functions estão activas. O segredo interno `prively_project_url` coincide com o URL do projecto novo.
- As migrations 20261210141000, 20261210150000, 20261210152000 e 20261210170000 estão aplicadas. A contagem de policies com auth.uid() directo caiu de 9 para 0; o índice de contagem de seguidores da Fase 12 foi preservado e o advisor já não reporta índice duplicado. anon não executa os RPCs privados endurecidos; get_public_feature_flags() é a única função SECURITY DEFINER executável por anon. Permanecem avisos do advisor para 191 funções SECURITY DEFINER executáveis por authenticated, 64 checks de policies permissivas múltiplas e 2 extensões em public, a rever por função/policy.
- Na consola Auth do projecto novo, CAPTCHA está desligado e a protecção contra palavras-passe comprometidas também está desligada; o painel indica que esta última requer configuração do fornecedor de email. Estes controlos continuam bloqueios de segurança.
- O projecto Supabase antigo gaonupelgtpfthouyobh continua sem acesso pela ligação actual: esta lista apenas a organização Burlas e os projectos prively e Moto Futuro; a leitura directa do projecto antigo é negada. Não foram copiados utilizadores, canais, publicações, saldos ou ficheiros. A base nova tem 0 utilizadores Auth, 0 media_assets e 0 objectos Storage.
- O frontend Vercel fica sem deploy nesta fase, conforme pedido. `.github/workflows/deploy.yml` é manual e não foi executado. O smoke não substitui o teste de um URL real.
- O workflow de backup continua sem execução bem-sucedida comprovada e o restore drill não foi feito. Não há projecto separado de staging; branching automático do Supabase GitHub exige plano Pro.
- Permanecem bloqueados a abertura pública, revisão jurídica, publicação final de Termos/Privacidade, fornecedor de KYC, pagamentos de produção, detecção de conteúdo ilegal, equipa humana de moderação/suporte, teste de segurança externo, backups e recuperação validados.
- A política aprovada de gorjetas é 10%; a proposta de 20% no modelo comercial foi substituída por esta decisão. Os Termos v1.0.0 e `platform_settings` coincidem: 20% por defeito, 10% em gorjetas e 0% em encontros.
- As credenciais de fornecedores incluídas no material de entrada não foram reutilizadas e devem ser rodadas antes da produção.

## Stack

- React 19 + TypeScript
- Vite + Tailwind CSS 4
- Supabase Auth + PostgreSQL + RLS + Storage + Edge Functions
- TUS para uploads resumíveis
- Vitest + Testing Library
- Testes de regressão SQL nativos executáveis directamente no PostgreSQL
- Playwright preparado para E2E
- Vercel para frontend
- Node.js 24

## Estado por fase

### Fases 1 a 3

A superfície principal da Prively está implementada em código: cliente, criadora, operações/admin e estados extremos. As funcionalidades que ainda dependem de infraestrutura externa ficam atrás das respectivas flags e não são apresentadas como live quando o backend não está pronto.

### Fase 4

O núcleo de identidade e segurança está ligado ao Supabase Auth, papéis, permissões, RLS, age verification, KYC, consentimentos, estados de conta e funções server-side. A regra estrutural é que a UI não decide permissões.

### Fase 5, Content Engine & Media Infrastructure

A camada de conteúdo e media real está implementada com:

- posts, channels, tiers e visibilidade;
- stories e PPV;
- uploads privados e uploads resumíveis via TUS;
- bucket prively-private privado;
- media_assets com integridade, processamento, moderação e watermark;
- SHA-256 calculado server-side pelo worker, com validação opcional do hash indicado pelo cliente;
- jobs de integridade, arquivo, moderação, thumbnail, watermark e HLS;
- signed URLs de curta duração através do fluxo de media autorizado;
- can_view_post() e get_media_access() como autoridade de acesso;
- logs de acesso a media;
- bucket compliance-archive privado;
- arquivo de conformidade com retention_days proveniente de platform_settings;
- consentimento associado a cada upload;
- endpoint get-media-preview para previews bloqueados, devolvendo apenas derivados seguros e nunca o ficheiro original;
- Cortina ligada ao preview seguro em vez de blur CSS do ficheiro original;
- fila operacional de processamento para moderadores/admin;
- recuperação de jobs concorrentes através de claim condicional;
- publicação impedida enquanto a media necessária não estiver pronta.

A especificação exige explicitamente que o ficheiro real nunca seja entregue enquanto não existir autorização e que a Cortina receba apenas uma miniatura borrada gerada no servidor. fileciteturn0file0L304-L322 fileciteturn0file0L953-L959

## Segurança de media

Todos os buckets de media são privados. O acesso normal usa a função server-side de media e URLs assinadas de curta duração. A especificação determina RLS, URLs assinadas de 60 segundos, logs de acesso e nenhuma entrega do ficheiro real para utilizadores sem autorização. fileciteturn0file0L1066-L1075

O arquivo de conformidade também permanece privado, fora das interfaces de cliente e criadora, e deve ser acessível apenas pelos papéis autorizados e sempre auditado. fileciteturn0file0L778-L780

## O que ainda depende de infraestrutura externa

O worker de media já está activo na Supabase. Os jobs que dependem de um fornecedor externo de processamento ou moderação ficam bloqueados de forma explícita quando MEDIA_PROCESSOR_ENDPOINT ou MEDIA_SCAN_ENDPOINT não estão configurados. Isto é intencional: a plataforma não fabrica resultados de moderação, thumbnails, HLS ou watermark.

O dispatcher automático de jobs foi mantido desligado nesta fase porque não foi possível certificar, com o nível de segurança exigido, a autenticação interna entre PostgreSQL e Edge Function. O processamento autorizado continua disponível através do worker autenticado e da fila operacional. Não há trigger ou cron não autenticado a consumir a fila.

## Estado de deploy

O deploy do frontend Vercel foi adiado a pedido do utilizador. .github/workflows/deploy.yml é manual e não foi executado. A integração GitHub → Supabase está activa e aplicou as 263 migrations da main ao projecto novo. Os workflows de smoke não substituem a validação num URL publicado quando PRIVELY_PRODUCTION_URL não está configurado.

## Dados de produção

Não foram introduzidos criadores, clientes, media ou métricas fictícias na base de dados de produção. No momento da auditoria da Fase 5, as tabelas media_uploads, media_processing_jobs e compliance_objects estavam sem registos de produção.

A especificação proíbe explicitamente dados fictícios, contadores fabricados, criadoras fictícias e funcionalidades fingidas em produção. fileciteturn0file0L737-L750

## Fase 6, Wallet, Ledger & Payments Core

A Fase 6 está implementada no núcleo financeiro real, sem saldos simulados.

- ledger append-only com partidas dobradas e trigger diferido que exige pelo menos duas linhas e soma zero;
- balances derivadas do ledger e sem permissões de escrita directa para cliente;
- idempotência nas intenções financeiras e no fluxo de pagamentos;
- comissão configurável por platform_settings;
- creator_pending e creator_available com retenção configurável;
- top-ups com estados pending, processing, paid, failed, cancelled, expired e reversed;
- eventos de webhook com HMAC e deduplicação por provider + event_id;
- payouts com destino cifrado, estados, aprovação financeira e reversão;
- refunds por lançamentos compensatórios, nunca por alteração histórica;
- escrow real com hold, release e refund;
- renewals de subscrições por pg_cron;
- spend limits diário, semanal e mensal aplicados no servidor no fuso Africa/Maputo;
- reconciliação de ledger com alerta de divergência e histórico da execução;
- FX em MZN como moeda contabilística, com tabela de taxas e worker horário configurável;
- invoices e receipts financeiros;
- exportação privada de histórico CSV e recibo PDF;
- Finance Guard separado do Admin Guard, com MFA/AAL2 obrigatório;
- interface real para carteira do cliente, ganhos da criadora, limites de gasto e Control Room financeiro.

As funções financeiras críticas estão protegidas por SECURITY DEFINER, e os caminhos internos de top-up, payout e reconciliação não ficam expostos ao papel anon. O browser não escreve balances nem ledger_entries.

### Provider de pagamentos

A arquitectura está pronta para o adapter Paysuite para M-Pesa, e-Mola, mKesh, Ponto24 e cartão. O código usa URLs, chaves e formato de assinatura configuráveis por secrets. Não existem credenciais no cliente.

A integração não é declarada como operacional até existirem as credenciais e os endpoints oficiais da conta de produção. Enquanto isso, a UI apresenta os estados reais de configuração e não cria pagamentos fictícios.

### Estado dos pagamentos

O núcleo financeiro executa o fluxo de top-up e payout através de Edge Functions, mas saldo só é criado ou retirado quando o estado financeiro correspondente é confirmado pelo backend ou provider. Um provider indisponível não cria saldo.

O cartão está desactivado pela configuração de produção até existir PSP aprovado e integração validada.

### Segurança financeira

Acesso a destinos de payout exige AAL2 e fica registado no financial audit log. Aprovação, rejeição e reconciliação financeira também exigem AAL2.

A retenção do arquivo de conformidade da Fase 5 continua configurável separadamente.


### Step-up para levantamentos

Levantamentos de criadora exigem KYC aprovado, telefone confirmado e uma verificação MFA recente. A UI usa o MFA Phone do Supabase para enviar o código por SMS e elevar a sessão para AAL2; o RPC de payout volta a validar estas condições no servidor. O Supabase documenta Phone MFA como segundo factor suportado e a promoção da sessão para AAL2 após a verificação bem sucedida. citeturn858121search0turn858121search2

### Princípio de secrets

As chaves de provider ficam exclusivamente no ambiente seguro das Edge Functions. O browser não recebe chaves secretas nem service role. A documentação actual do Supabase recomenda secret keys apenas em backend e validação específica para funções autenticadas ou webhooks. citeturn835509search0turn835509search1turn835509search4

### Estado de produção da Fase 6

Implementado e aplicado no Supabase:
- schema financeiro;
- RPCs financeiras;
- cron jobs;
- Edge Functions payments-create-topup, payments-webhook, payout-process, financial-export e fx-refresh;
- UI de carteira, ganhos, limites e financeiro;
- testes SQL financeiros.

Ainda dependem de configuração externa real:
- credenciais e endpoints do provider de pagamentos;
- origem oficial de FX;
- OTP telefónico específico para levantamentos, que não existia nas fases anteriores e não foi fingido como implementado.

## Fase 8 · Safety, Moderation & Trust

A Fase 8 foi implementada na `main` com backend real e sem transformar encontros sociais em produto monetário. O documento define Reports, fila de moderação, IA e moderação humana, Appeals, Audit Trail, Compliance Access, Admin Access Log, Safety Check-in, Trusted Contacts, Panic Button, Meeting Availability, Meeting Requests, Safe Venues, Location Expiry, Emergency Alerts, DMCA, Anti-leak, Watermark Tracking e Legal Holds. fileciteturn172file0L691-L751

### Moderação
- `reports` recebe denúncias de perfil, post, mensagem, comentário, media e encontro, com prioridade server-side para categorias críticas.
- `moderation_queue` e `moderation_actions` formam a fila operacional e o trilho de decisões humanas. A fila mantém referência exacta ao post, media, mensagem e appeal que originou o caso.
- `submit_appeal()` permite recurso após decisão e mantém o caso auditável.
- `moderation-scan` é uma Edge Function real. Só chama fornecedor externo quando `feature_flags.ai_moderation=true` e as secrets do provider existem. Sem provider não inventa classificação.
- Conteúdo sinalizado pela IA pode ser removido/blocked automaticamente e fica disponível para decisão humana posterior.

### Compliance View e auditoria
- `audit_log` é append-only e tem hash chain entre eventos.
- `admin_access_log` regista quem acedeu a conteúdo privado, o alvo, o tipo de acesso, o motivo e a aprovação secundária.
- `compliance_access_requests` exige motivo escrito, expiração de 30 minutos e segunda pessoa para DMs quando não existe ordem judicial.
- `compliance_read_message()` só funciona com um access request aprovado, valida o alvo exacto e regista o acesso efectivo em `admin_access_log` e `audit_log`.
- Policies administrativas genéricas foram removidas das superfícies sensíveis da Fase 7 e a Fase 8 mantém essa fronteira.

### Segurança física
- `trusted_contacts`, `safety_checkins`, `panic_events` e `safety_location_shares` foram implementados com RLS.
- A localização é opcional e expira/purga automaticamente depois de 24 horas.
- `safety-alert-dispatch` notifica o suporte dentro da plataforma e integra contactos externos através de webhook HMAC quando o provider de segurança estiver configurado. Check-ins expirados também geram notificações internas pelo job server-side.
- O sistema nunca apresenta uma notificação falsa de SMS enviado. Sem provider, o estado é `not_configured`.
- O painel de Emergências lê incidentes através de RPC server-side e permite resolução auditada.

### Encontros sociais
A especificação determina explicitamente a separação entre encontro social e transacção. fileciteturn172file0L737-L751

- `availability_slots` fornece janelas de disponibilidade.
- `meeting_requests` permite pedido, aceitação, recusa, cancelamento e expiração.
- `safe_venues` aceita apenas `cafe`, `restaurante` e `centro_comercial`.
- `meeting_requests`, `availability_slots` e `safe_venues` não têm campos de preço, pagamento, comissão ou escrow.
- Não existem hotéis ou alojamentos neste módulo.
- O pedido de encontro continua ligado ao DM normal e não cria qualquer transacção financeira.

### DMCA e anti-leak
- `dmca_requests` recebe pedidos públicos de remoção com validação básica e fila jurídica/moderação.
- `legal_holds` bloqueia retenção de evidência até libertação explícita pela conformidade.
- `watermark_events` regista a utilização da marca de água por asset, utilizador, contexto e token hash.
- A plataforma mantém a dissuasão e rastreabilidade, sem prometer bloqueio de screenshots. Isso está alinhado com a regra da especificação. fileciteturn172file0L1154-L1156

### UI/UX/CX/SD
- As rotas de cliente incluem `Encontros sociais` e `Denúncias`.
- A criadora tem `Segurança`, `Check-in`, `Pânico` e `Encontros sociais` funcionais.
- Admin tem `Moderação`, `Conformidade`, `Legal Holds`, `Locais seguros` e `Emergências`.
- Perfil, post e mensagem têm acção de denúncia real ligada ao backend.
- O DMCA público usa formulário real, não placeholder.
- As cópias respeitam o tom pt-MZ do documento e evitam promessas falsas de segurança. fileciteturn172file0L1031-L1108

### Testes e regressão
- `supabase/tests/database/phase8_safety_moderation_meetings_test.sql`: **16/16 critérios aprovados** directamente no projecto Supabase.
- `supabase/tests/database/phase7_social_realtime_test.sql`: **24/24 critérios aprovados** novamente depois da Fase 8.
- Regressão do núcleo financeiro confirmou ledger, balances, topups, payouts, escrow e os contratos públicos/internos sem alterações indevidas.
- O hardening final removeu execução pública de helpers internos da Fase 8 e corrigiu policies e índices que afectavam `moderation_scans` e `financial_audit_log`.

### Integrações externas ainda condicionadas
- IA de moderação: `feature_flags.ai_moderation=false` até existir provider aprovado e secrets configuradas.
- Alertas SMS/contactos: `feature_flags.safety_alerts=false` até existir provider/webhook seguro.
- LiveKit, Push e tradução continuam controlados pelas flags das fases anteriores quando as credenciais externas não estão disponíveis.
- O código não apresenta nenhuma destas integrações como activa enquanto o provider real não estiver configurado.

## Fase 9 · Business Engine & Advanced Monetization

A Fase 9 está implementada na \`main\` com contratos reais de negócio, monetização avançada e integrações condicionadas por feature flag. O documento de referência define nesta fase Custom Requests, Escrow, Auctions, Anti-sniping, Bundles, Promotions, Gifts, Product Store, Orders, Giveaways, Loyalty, Points, Missions, Streaks, Badges, Rankings, Fan ranking, Creator analytics, Fan CRM, Goals, Referral, Agency, Premium features, Featured creators, Premium client layer, Recommendation engine, Translation, AI response assistant, Auto captions, Face blur e processamento avançado de media. fileciteturn350file0L755-L823

### Business transactions

- Custom Requests: pedido com briefing e orçamento, aceite, recusa, contraproposta, entrega, disputa e escrow server-side.
- Auctions: licitação server-side, incremento mínimo, lock de linha e extensão anti-sniping de 120 segundos.
- Bundles: compra idempotente com promoção opcional e ledger.
- Promotions: códigos por canal, percentagem ou valor fixo, limites por utilizador e limite global de utilizações.
- Gifts: continuam no ledger da plataforma, sem saldo alterado pelo cliente.
- Product Store: produtos, stock, encomendas e escrow. A morada é cifrada com AES-GCM numa Edge Function antes de ser guardada.
- Shipping access: só o owner do canal da encomenda recebe a morada desencriptada e cada acesso fica no audit_log.
- Giveaways: entrada pelo servidor, sorteio determinístico baseado num seed aleatório guardado e auditado, com job automático de encerramento.

### Loyalty, rankings e analytics

- Loyalty Points, Missions, Streaks e Badges estão server-side. Missões têm uma constraint que impede requisitos de gasto. fileciteturn350file0L781-L795
- Creator Ranking usa crescimento e engagement. O cálculo não usa earnings.
- Fan Ranking usa gasto atribuído por canal, com fan_ranking_opt_out e sem leitura directa do ranking interno por clientes.
- Creator Analytics é calculado a partir de actividade real, com fronteiras de dia no fuso Africa/Maputo.
- Fan CRM usa pseudónimo, subscrições, compras e mensagens, com notas e tags isoladas por canal.
- Goals calculam progresso no servidor.

### Referral, Agency e Premium

- Referral e Agency têm backend e superfícies de administração implementados. Qualquer activação pública continua subordinada às validações económicas, jurídicas e operacionais previstas no gate.
- O módulo de Agency não expõe saldo, payout, credenciais, KYC privado ou DMs privadas e permite que a criadora saia da relação.
- Premium Features e Featured Creators têm tabelas, RPCs, débito pelo ledger e duração configurável.
- Selo pago mantém source=purchased, separado da verificação KYC, de acordo com a especificação. fileciteturn350file0L1162-L1169

### Recommendation Engine

Existe uma primeira camada server-side de recomendações com eventos de impressão, abertura, follow, subscribe, purchase, hide e not_interested. O ranking mistura actividade recente, cidade e destaque configurado. Os embeddings têm apenas o contrato de armazenamento jsonb; não é apresentado um motor vectorial activo onde a infraestrutura actual não o suporta.

A camada nunca fabrica métricas de popularidade. A UI usa dados reais das tabelas de canais, analytics e featured placements, em linha com a regra de não inventar números nem utilizadores. fileciteturn350file0L1101-L1115

### IA e processamento avançado

Existem contratos reais para:
- ai-response-assistant, que só funciona com provider aprovado e secret configurada, e devolve sugestões sem enviar mensagens automaticamente;
- media-advanced-process, com jobs para caption, face_blur e advanced_media;
- process-media-job, que escreve derivados seguros em caption_path e face_blur_path;
- get-media-url, que pode servir variantes autorizadas como face_blur e o caminho de watermark.

Estas integrações permanecem desligadas até provider e secrets reais estarem configurados. A especificação exige que a política do fornecedor permita processar conteúdo adulto antes de enviar texto/media para serviços de IA. fileciteturn350file0L1166-L1170

Flags actualmente desligadas por dependência externa ou validação: translation, live, push, ai_response_assistant, auto_captions, face_blur e advanced_media_processing. Referral, Agency e as funcionalidades de negócio da Fase 9 estão activas no código porque os seus contratos backend e UI foram implementados; isto não elimina os bloqueios externos de lançamento. A plataforma não mostra estas superfícies como activas quando o provider não está certificado.

### Segurança e RLS

Todas as tabelas introduzidas na Fase 9 têm RLS. Os caminhos financeiros continuam server-side e os helpers internos não têm execução para anon/clientes. Foram optimizadas policies com (select auth.uid()) e adicionados índices para FKs críticas. A morada da loja não fica disponível por select normal do browser. A descoberta e os eventos de recomendação exigem identidade e verificação de idade no servidor.

A Fase 9 também revelou e corrigiu um bug herdado da Fase 8 no hash do audit_log: o digest da extensão crypto está no schema extensions e agora é chamado de forma explicitamente qualificada e compatível com o runtime. O teste de runtime confirmou escrita auditada com event_hash presente.

### Edge Functions

Activas e verificadas no Supabase:
- create-order
- order-shipping-access
- ai-response-assistant
- media-advanced-process
- process-media-job
- get-media-url

As funções usam verify_jwt=true onde a operação é autenticada. Não existem secrets no cliente.

### UI, UX, CX e Service Design

Foram ligadas à aplicação real:
- cliente: descoberta, pedidos personalizados, leilões, loja, bundles, presentes, sorteios, fidelidade e premium;
- criadora: pedidos, leilões, loja, analytics, fan CRM, metas e promoções;
- control room: business engine e estado das integrações;
- mensagens de estado e vazios não usam dados fictícios e os CTAs descrevem o resultado da acção.

A arquitectura mantém a orientação mobile-first, o visual Cordão de Veludo e a regra de não usar afirmações falsas de segurança. fileciteturn350file0L1173-L1284

### Testes e regressão

No Supabase real:
- phase9_business_engine_test.sql: 18/18 critérios aprovados;
- phase7_social_realtime_test.sql: 24/24 critérios aprovados;
- phase8_safety_moderation_meetings_test.sql: 16/16 critérios aprovados.

Smoke tests adicionais executados:
- refresh_creator_analytics() executou;
- refresh_rankings() executou;
- award_badges() executou;
- draw_due_giveaways() executou sem erros;
- novo audit_log recebeu evento rankings_refreshed com event_hash válido.

A suite financeira da Fase 6 continua com a limitação documentada de depender de pgTAP no ficheiro original; a validação remota dessa fase permanece baseada no smoke SQL já documentado.

### Estado de deploy

O Supabase GitHub está ligado ao repositório edmundokutuzov333/prively, branch de produção main, com aplicação de migrations activa. O deploy do frontend Vercel fica adiado conforme o pedido actual. .github/workflows/deploy.yml é manual e não foi executado. O workflow de smoke está verde, mas ignorou o teste do browser porque PRIVELY_PRODUCTION_URL não está configurado. Não há validação de um URL frontend publicado nesta fase.

## Fase 10 · Production Hardening, Integration & Launch

A Fase 10 implementa o hardening previsto no documento: TypeScript strict, auditoria de source, testes unitários, SQL/RLS, Playwright + axe, CI/CD, rate limiting, observabilidade, CSP/security headers, health checks, runbooks, migration validation, staging e deployment gates. A especificação determina ainda testes de segurança, concorrência, pagamentos, webhooks, idempotência, ledger reconciliation, media access, accessibility AA, mobile/3G/4G, PWA, backups, recovery e um production readiness audit antes de qualquer lançamento público. fileciteturn651file0L827-L909

### Hardening executado

- TypeScript strict, noUnusedLocals e noUnusedParameters permanecem activos.
- ESLint mantém no-explicit-any como erro.
- production-audit.mjs verifica browser source, Edge Functions, secrets, TODO/FIXME, console.log, dangerouslySetInnerHTML, security headers, CI scripts e configuração Supabase.
- ProductionErrorBoundary foi adicionado ao shell React e envia eventos sanitizados para client-error.
- Edge Function health verifica o contrato da base de dados sem expor detalhes internos.
- CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP, CORP e X-Frame-Options foram adicionados ao vercel.json.
- As migrations 20260930044000 e 20261210150000 normalizam as chamadas RLS de auth.uid() para init-plan; no projecto novo, o advisor reporta 0 auth_rls_initplan. A migration 20261210152000 mantém o índice exigido pelo discovery da Fase 12 e remove o duplicado.
- Todos os public tables têm RLS e pelo menos uma policy explícita.
- Todos os buckets de Storage continuam privados.
- security_rate_limits aplica limites server-side a reports, topups, payouts e mensagens, com limpeza automática.
- Os contratos financeiros de entrada, encontrados sem EXECUTE para authenticated, foram restaurados. Os guards de autorização permanecem dentro das funções.
- has_current_creator_terms() e has_legal_acceptance() agora limitam a consulta à conta autenticada, mantendo o acesso de serviço necessário. A regressão Phase 10 comprova isolamento entre utilizadores.
- O production readiness pipeline não liga o lançamento automaticamente.

### Production Readiness Gate

Foi criado o RPC administrativo get_production_readiness() e a rota /admin/production.

No projecto Supabase novo, production.launch_enabled e wallet.production_enabled estão **OFF**. Os pré-requisitos ainda marcados como falsos são revisão jurídica, publicação de Termos e Privacidade, fornecedor KYC, fornecedor de pagamentos, teste externo de segurança, equipa de moderação, backups validados e recovery drill.

O RPC exige uma sessão admin. A verificação directa actual devolveu admin_required; a base nova tem 0 utilizadores Auth, por isso o gate não pode ser recalculado por uma sessão administrativa ainda. Não se declara a plataforma pronta para lançamento.

### Rate limiting

A camada security_rate_limits usa lock transaccional para concorrência. Existem triggers de servidor para reports, topup intents, payouts e mensagens. O chat mantém também o limite específico existente.

### Observabilidade e recuperação

Foram adicionados:
- client_error_events privado;
- Edge Function client-error;
- Edge Function health;
- retenção automática de telemetry;
- docs/production-readiness.md;
- docs/recovery-runbook.md;
- workflow separado para staging;
- workflow manual de carga k6 com 200 VUs;
- workflow de deploy de produção condicionado a secrets e ambiente production.

A carga de 200 utilizadores está preparada no repositório, mas ainda não foi executada contra uma URL real de produção/staging porque não existe uma URL de carga validada configurada como secret.

### QA automatizado

O CI foi expandido para:
- typecheck;
- lint;
- unit tests;
- source audit;
- build;
- supabase db lint --local;
- supabase test db;
- suites SQL nativas de Fase 6, 7, 8, 9 e 10;
- Playwright + axe em rotas públicas;
- política de security headers em E2E quando executado contra um deployment real.

Suites validadas directamente no Supabase real:
- Fase 6 native: 20/20
- Fase 7 regression: 24/24
- Fase 8 regression: 16/16
- Fase 9 regression: 18/18
- Fase 10 production hardening: 19/19

Smoke adicional:
- refresh_creator_analytics(): OK
- refresh_rankings(): OK
- award_badges(): OK
- draw_due_giveaways(): OK
- hash do audit_log: OK
- rate-limit concorrente: OK
- production readiness gate: launch_enabled=false; RPC administrativo não recalculado porque o projecto novo ainda não tem utilizadores Auth

### Edge Functions verificadas

O novo projecto Supabase apresenta **36 Edge Functions ACTIVE**, incluindo health, client-error, operações de KYC e pagamentos, media e Streamtape, chat, LiveKit, moderação, segurança e Fase 9.

### CI/CD e staging

Existem agora:
- .github/workflows/ci.yml
- .github/workflows/deploy.yml
- .github/workflows/staging.yml
- .github/workflows/load.yml

Os deploys externos estão condicionados às secrets de ambiente. Isto evita que uma configuração incompleta seja confundida com um deploy operacional.

### Advisor status

Findings observados no projecto Supabase novo em 10/12/2026:

- Segurança: anon_security_definer_function_executable = 1 (get_public_feature_flags(), allowlist pública); authenticated_security_definer_function_executable = 191; extension_in_public = 2 (citext e pg_net).
- Desempenho: auth_rls_initplan = 0; multiple_permissive_policies = 64 (warnings); duplicate_index = 0; unindexed_foreign_keys = 60 e unused_index = 139 (informativos no advisor).
- Health: sem findings. Não há issues Supabase de severidade crítica na verificação actual.
- Os avisos de funções SECURITY DEFINER autenticadas exigem revisão de autorização por função; não são automaticamente classificados como vulnerabilidades. Os avisos de policies e índices são trabalho de revisão de desempenho.
- get_public_feature_flags() é a única função SECURITY DEFINER ainda executável por anon; os RPCs financeiros e de comunicação endurecidos e ledger_immutable foram verificados na base nova.
- CAPTCHA e protecção contra palavras-passe comprometidas continuam desligados na consola Auth. A interface indica que esta última requer configuração do fornecedor de email.

### Regressão local de migrations

A reprodução local de todas as migrations revelou dependências históricas na migration de reconciliação da Fase 7. Foram restaurados nessa migration os contratos `can_view_post`, `notify_user` e `unfollow_channel` antes dos `GRANT/REVOKE`, mantendo o mesmo comportamento do projecto remoto. Isto elimina diferenças entre o histórico local reconstruível e o schema remoto já existente.

### Estado actual de lançamento

O sistema tem código e backend substancialmente alinhados com a especificação, mas o estado **não é launchable**. Permanecem bloqueios externos que não podem ser falsificados em código: parecer jurídico, publicação final dos documentos legais, provider de KYC, provider de pagamentos compatível, detecção de conteúdo ilegal, equipa humana 24 horas, teste externo de segurança, validação de backups e recovery drill, e criadoras verificadas para a abertura inicial. A flag production.launch_enabled continua false; o RPC administrativo devolveu admin_required porque o projecto novo ainda não tem utilizadores Auth.

A plataforma está portanto em estado de integração e validação final, não em estado de lançamento público. Isto é consistente com a especificação oficial, que diz que uma fase só termina quando a entrega funciona de ponta a ponta, está testada e ligada, e que as condições de abertura precisam de validação externa. fileciteturn854file0L814-L826

## Validação antes de produção pública

A conclusão de código não é suficiente para abrir publicamente a plataforma. A própria especificação exige validação jurídica, termos publicados, KYC, detecção de conteúdo ilegal, equipa de moderação e suporte, criadoras verificadas e teste externo de segurança antes do lançamento público. fileciteturn0file0L543-L545

## Fase 7 · Social Graph, Realtime & Communication

A Fase 7 foi implementada na `main` com backend real, RLS, RPCs, Realtime, Presence, chat, anexos privados, mensagens bloqueadas, notificações e contratos server-side para chamadas e LiveKit. As migrations de reconciliação e hardening desta fase foram aplicadas ao projecto Supabase e a suite de regressão devolveu 24/24 critérios aprovados.

### Social Graph
- `follows`, `blocks` e `hidden_from` com mutações por RPC e verificação server-side.
- Bloqueio é aplicado no acesso a conteúdo, conversas, mensagens e salas.
- Comentários e reacções usam RLS ligado a `can_view_post`.
- Wishlist usa RPCs idempotentes de leitura/escrita autorizada.
- A função interna de bloqueio não fica exposta como um oracle a clientes.

### Chat e Realtime
- `conversations`, `conversation_members` e `messages` permanecem protegidos por RLS.
- Corrigida a vulnerabilidade anterior em que a política de mensagens usava uma condição tautológica.
- Envio passa por `send_message_v2()`; o cliente não insere mensagens directamente.
- Mensagens pagas usam o ledger da Fase 6. Mensagens bloqueadas usam `message_locked_content` e `unlock_message()`.
- Estado de leitura é persistido com `mark_message_read()` e `mark_conversation_read()`.
- Presence de digitação usa tópico separado `typing:<conversation-id>`; alterações Postgres usam `conv:<conversation-id>`.
- A publicação `supabase_realtime` inclui as tabelas necessárias para comunicação e actividade social.

### Attachments
- Bucket privado `prively-chat`.
- Upload através de URL assinada temporária.
- Anexo só muda de `pending` para `attached` quando a mensagem autorizada é criada.
- Leitura usa URL assinada de 60 segundos e passa pela RLS de membros e pela regra de desbloqueio.
- Edge Functions activas: `chat-attachment-upload-url` e `chat-attachment-url`.

### Privacy e notificações
O aviso de privacidade das conversas segue o texto definido na especificação e aparece no primeiro acesso da conversa. As notificações não copiam corpo de mensagens nem dados reais para o payload.

Existe agora infraestrutura Web Push com:
- `push_subscriptions` e registo por RPC.
- Service worker próprio com Workbox e tratamento de `push`/click.
- `process-push-notifications` como Edge Function privada por token de job.
- Flag `feature_flags.push=false` enquanto VAPID ainda não estiver configurado.

### Chamadas e Live
- `start_call()`, `heartbeat_call()`, `end_call()` e `bill_active_calls()`.
- Billing por minuto é server-side e usa o ledger, nunca o cliente.
- Heartbeat perdido encerra a sessão por timeout.
- Saldo insuficiente encerra a chamada e gera notificação neutra.
- `live_sessions` suporta `free`, `paid` e `private`, com `private_client_id`, `per_minute_price` e heartbeat.
- `create_live_session()`, `heartbeat_live()`, `end_live()` e `bill_private_live_sessions()` foram implementados.
- LiveKit continua atrás de flag enquanto as credenciais e endpoint externos não estiverem certificados.

### Tradução
A Edge Function `translate-message` existe com cache em `message_translations`, mas permanece desligada por `feature_flags.translation=false` até existir um fornecedor aprovado para conteúdo adulto e as respectivas secrets.

### Segurança e regressão
- `chat_rate_limits` tem RLS activo e não pode ser lida ou alterada pelos papéis de cliente.
- As policies da Fase 7 foram optimizadas para avaliar `auth.uid()` uma vez por statement, reduzindo custo por linha em Realtime e chat.
- Foram adicionados índices para FKs críticas de mensagens, polls e wishlist.
- Foi removido o índice duplicado de mensagens e a constraint redundante de votos.
- Foi criada uma API de `can_view_post(uuid)` limitada ao utilizador autenticado. A variante que aceita um `user_id` arbitrário permanece interna.
- Políticas administrativas genéricas foram removidas das tabelas de comunicação privada; acesso de conformidade continuará a ser feito através da camada específica de Compliance View da Fase 8.
- O RPC legado `send_message(uuid,text)` deixou de ser executável pelo cliente. O único caminho público para envio é `send_message_v2()`, que aplica rate limit, autorização, DM mode e cobrança server-side.
- Os oracles `is_blocked()` e `is_hidden_from()` continuam internos.
- Os índices duplicados de anexos e traduções foram removidos da produção e o migration file foi corrigido para não os recriar em instalações novas.
- A suite `supabase/tests/database/phase7_social_realtime_test.sql` usa SQL nativo, sem depender de pgTAP.
- Validação Supabase da Fase 7: **24/24 critérios aprovados** antes e depois do hardening de performance.
- O migration final de performance foi aplicado no Supabase sem alteração de dados de produção.

### Estado de integração

Operacional no Supabase: schema, RLS, RPCs, storage privado, Realtime publication, Presence contracts, chat, notificações, anexos privados e billing server-side das chamadas.

Ainda condicionado a configuração externa: VAPID para Push, fornecedor de tradução aprovado, credenciais LiveKit e ligação de produção da Vercel. A Fase 7 não activa estes caminhos como se estivessem configurados quando as credenciais reais não existem.

## Termos e Condições para Criadoras · v1.0.0

Os Termos e Condições para Criadoras foram integrados como documento versionado e fluxo real de aceitação.

A implementação inclui:
- documento completo em `src/content/creatorTerms.ts`, com as 16 declarações obrigatórias;
- rota pública `/legal/termos-criadoras` para leitura integral e aceitação;
- cadastro de criadora com todas as 16 caixas obrigatórias e botão bloqueado até conclusão;
- RPC `accept_creator_terms()` com validação server-side da versão e de todas as declarações;
- tabela privada `creator_terms_acceptances` com RLS e trilho de auditoria;
- ligação da aceitação ao ledger jurídico `legal_acceptances`, incluindo `creator_terms`, `privacy` e `content_prohibited`;
- gate server-side `has_current_creator_terms()` aplicado às principais operações de criadora;
- acesso ao Estúdio bloqueado até a aceitação da versão vigente e KYC aprovado;
- comissão configurada em 20% por defeito e 10% para gorjetas, conforme os Termos v1.0.0. O cálculo server-side força 0% para encontros presenciais e estes não passam pelo motor financeiro;
- cadastro de criadora exige confirmação explícita de maioridade além das 16 declarações obrigatórias; o botão de criação permanece bloqueado até ambas estarem concluídas;
- mínimo de levantamento de 500 MZN mantido no motor financeiro;
- suite SQL nativa `creator_terms_native_test.sql`, teste unitário do documento e extensão da matriz de alinhamento da especificação.

A aceitação não é considerada aprovação jurídica final. O próprio documento fornecido para esta implementação continua marcado como modelo para discussão e requer revisão por advogado em Moçambique antes da publicação para produção. Por isso, `production.legal_reviewed` e `production.terms_published` permanecem deliberadamente desligados.
