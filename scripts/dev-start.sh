#!/usr/bin/env bash
# Cloud Agent / local helper: ensure Postgres is up, then run the CMS.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! pg_isready -q; then
  sudo pg_ctlcluster 16 main start || true
fi

for _ in $(seq 1 30); do
  if pg_isready -q; then
    break
  fi
  sleep 1
done
pg_isready -q

sudo -u postgres psql -v ON_ERROR_STOP=1 -d postgres <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'mise') THEN
    CREATE ROLE mise LOGIN;
  END IF;
END
$$;
SQL

if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname = 'mise'" | grep -q 1; then
  sudo -u postgres createdb -O mise mise
fi

CMS_ENV="$ROOT/apps/cms/.env"
if [ ! -f "$CMS_ENV" ]; then
  umask 077
  secret=$(python3 -c 'import secrets; print(secrets.token_hex(32))')
  cat > "$CMS_ENV" <<ENV
DATABASE_URL=postgresql://mise@127.0.0.1:5432/mise
PAYLOAD_SECRET=${secret}
ENV
fi

if curl -sf -o /dev/null --max-time 3 http://127.0.0.1:3000; then
  exit 0
fi

exec pnpm --filter @mise/cms dev
