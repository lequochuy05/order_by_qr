#!/usr/bin/env bash
set -euo pipefail
umask 077

load_env_file() {
  local file="$1"
  local line key value
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line%$'\r'}"
    [[ "$line" =~ ^[[:space:]]*(#|$) ]] && continue
    line="${line#export }"
    [[ "$line" =~ ^[[:space:]]*([A-Za-z_][A-Za-z0-9_]*)[[:space:]]*=(.*)$ ]] || continue
    key="${BASH_REMATCH[1]}"
    value="${BASH_REMATCH[2]}"
    value="${value#"${value%%[![:space:]]*}"}"
    value="${value%"${value##*[![:space:]]}"}"
    if [[ "$value" =~ ^\"(.*)\"$ ]]; then
      value="${BASH_REMATCH[1]}"
    elif [[ "$value" =~ ^\'(.*)\'$ ]]; then
      value="${BASH_REMATCH[1]}"
    fi
    if [[ -z "${!key+x}" ]]; then
      printf -v "$key" '%s' "$value"
      export "$key"
    fi
  done < "$file"
}

sanitize_jdbc_url() {
  local raw="${1#jdbc:}"
  if command -v python3 >/dev/null 2>&1; then
    python3 - "$raw" <<'PY'
import sys
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

jdbc_only = {
    "channelbinding",
    "stringtype",
    "applicationname",
    "preparethreshold",
    "rewritebatchedinserts",
    "currentschema",
}
parts = urlsplit(sys.argv[1])
kept = [
    (k, v)
    for k, v in parse_qsl(parts.query, keep_blank_values=True)
    if k.lower() not in jdbc_only
]
print(urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(kept), parts.fragment)))
PY
  else
    local base="${raw%%\?*}"
    if [[ "$raw" == *"?"* ]]; then
      local query="${raw#*\?}"
      local out="" pair key
      IFS='&' read -ra pairs <<< "$query"
      for pair in "${pairs[@]}"; do
        key="${pair%%=*}"
        case "${key,,}" in
          channelbinding|stringtype|applicationname|preparethreshold|rewritebatchedinserts|currentschema|"") continue ;;
          *) out="${out:+${out}&}${pair}" ;;
        esac
      done
      echo "${base}${out:+?${out}}"
    else
      echo "$base"
    fi
  fi
}

ENV_FILE="${ENV_FILE:-.env}"
if [[ -f "$ENV_FILE" ]]; then
  load_env_file "$ENV_FILE"
fi

: "${DB_URL:?DB_URL is required}"
: "${DB_USERNAME:?DB_USERNAME is required}"
: "${DB_PASSWORD:?DB_PASSWORD is required}"

PSQL_URL="$(sanitize_jdbc_url "$DB_URL")"
REQUIRE_ENCRYPTION="${BACKUP_REQUIRE_ENCRYPTION:-false}"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"

if [[ -z "${BACKUP_PASSPHRASE:-}" && "${REQUIRE_ENCRYPTION}" == "true" ]]; then
  echo "Refusing to create unencrypted backup while BACKUP_REQUIRE_ENCRYPTION=true (set BACKUP_PASSPHRASE)" >&2
  exit 2
fi

if [[ -n "${BACKUP_PASSPHRASE:-}" ]]; then
  if ! command -v openssl >/dev/null 2>&1; then
    echo "openssl is required when BACKUP_PASSPHRASE is set" >&2
    exit 2
  fi
  DEFAULT_OUTPUT="backups/qros-${TIMESTAMP}.dump.enc"
  OUTPUT="${1:-$DEFAULT_OUTPUT}"
  mkdir -p "$(dirname "$OUTPUT")"
  TEMP_DUMP="$(mktemp "${OUTPUT}.tmp.XXXXXX")"
  trap 'rm -f "$TEMP_DUMP"' EXIT

  PGPASSWORD="$DB_PASSWORD" pg_dump \
    "$PSQL_URL" \
    -U "$DB_USERNAME" \
    --format=custom \
    --no-owner \
    --no-privileges \
    --file "$TEMP_DUMP"

  export BACKUP_PASSPHRASE
  openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt \
    -pass env:BACKUP_PASSPHRASE \
    -in "$TEMP_DUMP" \
    -out "$OUTPUT"
  chmod 600 "$OUTPUT"
  echo "Encrypted backup written to $OUTPUT"
else
  OUTPUT="${1:-backups/qros-${TIMESTAMP}.dump}"
  mkdir -p "$(dirname "$OUTPUT")"

  PGPASSWORD="$DB_PASSWORD" pg_dump \
    "$PSQL_URL" \
    -U "$DB_USERNAME" \
    --format=custom \
    --no-owner \
    --no-privileges \
    --file "$OUTPUT"
  chmod 600 "$OUTPUT"
  echo "WARNING: Plaintext backup written to $OUTPUT (set BACKUP_PASSPHRASE to encrypt)" >&2
fi
