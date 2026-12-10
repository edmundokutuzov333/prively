# Prively backups

## Estado verificado em 10/12/2026

O projecto Supabase activo é `tvkxbgmdwgnxpbzooddc`. As 262 migrations do repositório estão registadas, com 136 tabelas públicas protegidas por RLS e quatro buckets privados. A ligação GitHub aplica migrations de `main` ao banco de produção.

A base nova foi verificada com 0 utilizadores Auth e 0 media_assets. Isto migrou o schema e o backend, não os dados do projecto antigo `gaonupelgtpfthouyobh`. Esse projecto continua inacessível pela conta ligada e não existe prova de cópia de utilizadores, canais, publicações, saldo ou histórico.

O workflow de backup está versionado e agendado, mas ainda não há prova de uma execução bem-sucedida nem de um artefacto de backup válido. O restore drill também não foi executado. Não existe ambiente separado de staging; o CI reconstrói uma base Supabase local desde zero, o que não substitui um restore drill isolado.

## Política

Frequência: diária.
Horário: 03:00 Africa/Maputo, equivalente a 01:00 UTC.
Formato: pg_dump --format=custom --no-owner --no-acl, seguido de gzip.
Destino: bucket B2 separado prively-backups.
Retenção: 30 dias.
Path: postgres/YYYY-MM-DD/<run-id>-<sha>.dump.gz.

## Artefactos

scripts/backup-db.mjs
supabase/migrations/20261001112000_prephase_backup_runs.sql

O workflow `.github/workflows/backup.yml` está agora versionado na `main` e agenda a execução diária às 03:00 Africa/Maputo. A execução só é operacional depois de os secrets de produção estarem configurados e de existir prova de uma execução bem-sucedida.

## Secrets

SUPABASE_PROJECT_REF
SUPABASE_DB_PASSWORD
B2_BACKUP_ENDPOINT
B2_BACKUP_REGION
B2_BACKUP_KEY_ID
B2_BACKUP_APPLICATION_KEY
B2_BACKUP_BUCKET

A credencial B2 deve ser específica do bucket de backups.

## Restore drill

Não executado. A validação continua bloqueada até haver credenciais de backup configuradas, artefacto de backup verificável e ambiente isolado de staging/restauro. O plano Free do projecto actual não permite branching automático de previews pela integração GitHub.


Bloqueador formal: backup válido e ambiente isolado para o restore drill. O workflow agendado, por si só, não conta como prova de recuperação.
