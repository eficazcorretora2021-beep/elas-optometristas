#!/usr/bin/env bash
# Testa as migrações e as regras de segurança (RLS) num PostgreSQL local.
# Uso: PGHOST=/tmp/pg PGPORT=5432 PGUSER=postgres npm run test:db
set -euo pipefail
cd "$(dirname "$0")/.."
DB=elas_test_$$
psql -v ON_ERROR_STOP=1 -q -c "create database $DB"
trap 'psql -q -c "drop database if exists $DB"' EXIT
for f in tests/00_supabase_stub.sql migrations/*.sql tests/01_rls_tests.sql; do
  psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$f"
done
