#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck disable=SC1091
. "$ROOT/deploy/lightsail.conf"

if [[ ! -f "$LIGHTSAIL_KEY_PATH" ]]; then
  echo "missing SSH key: $LIGHTSAIL_KEY_PATH" >&2
  exit 1
fi
if [[ ! -f "$ROOT/.env.local" ]]; then
  echo "missing $ROOT/.env.local" >&2
  exit 1
fi

SSH=(ssh -i "$LIGHTSAIL_KEY_PATH" -o StrictHostKeyChecking=accept-new -o IdentitiesOnly=yes)
SCP=(scp -i "$LIGHTSAIL_KEY_PATH" -o StrictHostKeyChecking=accept-new -o IdentitiesOnly=yes)
RSYNC_SSH="ssh -i $LIGHTSAIL_KEY_PATH -o StrictHostKeyChecking=accept-new -o IdentitiesOnly=yes"
TARGET="${LIGHTSAIL_USER}@${LIGHTSAIL_HOST}"

cd "$ROOT"

set -a
# shellcheck disable=SC1091
. "$ROOT/.env.local"
set +a
export NEXT_PUBLIC_SITE_URL="$LIGHTSAIL_SITE_URL"
export NODE_ENV=production

npm run build

rm -rf .next/standalone/public
cp -R public .next/standalone/public
mkdir -p .next/standalone/.next
rm -rf .next/standalone/.next/static
cp -R .next/static .next/standalone/.next/static

python3 - "$ROOT/.env.local" "$LIGHTSAIL_SITE_URL" <<'PY'
from pathlib import Path
import sys
src, site = Path(sys.argv[1]), sys.argv[2]
lines, replaced = [], False
for line in src.read_text().splitlines():
    if line.startswith("NEXT_PUBLIC_SITE_URL="):
        lines.append(f"NEXT_PUBLIC_SITE_URL={site}")
        replaced = True
    else:
        lines.append(line)
if not replaced:
    lines.append(f"NEXT_PUBLIC_SITE_URL={site}")
out = Path("/tmp/pcnhub.prod.env")
out.write_text("\n".join(lines) + "\n")
out.chmod(0o600)
print("env-ready")
PY

rsync -az --delete --exclude '.env' -e "$RSYNC_SSH" .next/standalone/ "${TARGET}:${LIGHTSAIL_REMOTE}/"
"${SCP[@]}" /tmp/pcnhub.prod.env "${TARGET}:${LIGHTSAIL_REMOTE}/.env"
"${SCP[@]}" "$ROOT/deploy/nginx.conf" "${TARGET}:/tmp/pcnhub.nginx.conf"
rm -f /tmp/pcnhub.prod.env

"${SSH[@]}" "$TARGET" "chmod 600 ${LIGHTSAIL_REMOTE}/.env && sudo install -m 644 /tmp/pcnhub.nginx.conf /etc/nginx/sites-available/pcnhub && sudo nginx -t && sudo systemctl reload nginx && sudo systemctl restart pcnhub && sleep 2 && systemctl is-active pcnhub"

code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "${LIGHTSAIL_SITE_URL}/")"
echo "deployed ${LIGHTSAIL_SITE_URL} status:${code}"
if [[ "$code" != "200" ]]; then
  echo "health check failed" >&2
  exit 1
fi
