# Prively Vercel deployment

## Estado verificado em 10/12/2026

A equipa conectada é Kutuzov (kutuzov1), no plano Hobby. O projecto prively foi criado e ligado ao repositório edmundokutuzov333/prively:

- Project ID: prj_xOty8yJ1dfMRNU5uzpjjtatfruSc
- Framework: Vite
- Install: npm ci
- Build: npm run build
- Output: dist
- Node: 24.x
- Alias prively.vercel.app: verificado e associado ao projecto

As variáveis públicas de produção VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY e VITE_APP_ENV estão configuradas para o novo projecto Supabase. Não foram adicionados segredos server-side ao Vercel.

A produção ainda não foi publicada. Uma compilação automática iniciada para 85ac1ea3 foi cancelada antes de ficar pronta. O projecto Vercel não tem deployment activo; o alias pode responder sem conteúdo publicado.

## Plano de alojamento

A equipa está em Hobby. Os termos da Vercel limitam esse plano a uso pessoal ou não comercial, o que não serve para a plataforma comercial Prively. A publicação aguarda um plano comercial permitido ou a escolha de outro fornecedor compatível. Não foi feito upgrade nem assumido qualquer custo.

## Gate de publicação

vercel.json define git.deploymentEnabled como false, e o projecto tem o passo de build ignorado enquanto a revisão de lançamento está fechada. Isto evita que cada push para main publique automaticamente a plataforma.

O workflow .github/workflows/deploy.yml continua preparado para uma publicação validada e exige VERCEL_TOKEN, VERCEL_ORG_ID e os dados Supabase no ambiente production. Esse ambiente não tem secrets configurados. O deploy só deve ser reactivado depois de escolher um plano/fornecedor compatível, aplicar as migrações, configurar os serviços e passar os critérios de produção.

## Configuração

A aplicação exige:

- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY
- VITE_APP_ENV

Apenas os dois primeiros valores públicos e o identificador do ambiente podem entrar no bundle do browser. Segredos server-side permanecem na Supabase ou no ambiente seguro do workflow.
