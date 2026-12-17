#!/usr/bin/env bash
#
# Provisions the GoDaddy VPS as the conference database server.
#
#   Target: sed server — 92.205.177.207 (Ubuntu 24.04, Europe)
#   Run as root:   sudo bash setup-vps.sh
#
# What it does:
#   1. Installs PostgreSQL 16.
#   2. Creates the rci database and an application role with a generated
#      password.
#   3. Issues a TLS certificate and makes Postgres require TLS, so the
#      connection from Vercel is encrypted and verifiable.
#   4. Opens 5432 to the internet but ONLY with TLS and password auth, and
#      installs fail2ban to blunt brute-force attempts.
#   5. Applies the schema.
#   6. Sets up a nightly backup, kept for 14 days.
#
# It is idempotent: safe to run again.

set -euo pipefail

DB_NAME="${DB_NAME:-rci}"
DB_USER="${DB_USER:-rci_app}"
PGVER=16
SSL_DIR="/etc/postgresql/${PGVER}/main/ssl"
BACKUP_DIR="/var/backups/rci"
PUBLIC_HOST="${PUBLIC_HOST:-$(hostname -I | awk '{print $1}')}"

say() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m !  %s\033[0m\n' "$*"; }

if [[ $EUID -ne 0 ]]; then
  echo "Run this with sudo." >&2
  exit 1
fi

# ---------------------------------------------------------------
say "Checking what is already running on this server"
# ---------------------------------------------------------------
# This box may not be idle. Report what is here before changing anything,
# and stop if PostgreSQL is already serving another application.
echo "--- listening sockets ---"
ss -ltnp 2>/dev/null | awk 'NR==1 || $4 !~ /127\.0\.0\.1|::1/' | head -20 || true
echo "--- memory / disk ---"
free -h | head -2 || true
df -h / | tail -1 || true

if systemctl is-active --quiet postgresql 2>/dev/null; then
  warn "PostgreSQL is ALREADY RUNNING on this server."
  warn "This script would add a database to it, not replace it — but check"
  warn "that nothing else depends on its configuration first."
  read -r -p "Continue? [y/N] " ok </dev/tty || ok=n
  [[ "$ok" =~ ^[Yy]$ ]] || { echo "Stopped. Nothing was changed."; exit 0; }
fi

if ss -ltn 2>/dev/null | grep -qE ':(80|443)\s'; then
  warn "Something is serving HTTP(S) on this box — it is NOT idle."
  warn "This script does not touch ports 80/443 and leaves ufw as it found it."
fi

# ---------------------------------------------------------------
say "Installing PostgreSQL ${PGVER}"
# ---------------------------------------------------------------
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq postgresql-${PGVER} postgresql-contrib ufw fail2ban openssl >/dev/null
systemctl enable --now postgresql

PGCONF="/etc/postgresql/${PGVER}/main/postgresql.conf"
PGHBA="/etc/postgresql/${PGVER}/main/pg_hba.conf"

# ---------------------------------------------------------------
say "Issuing a TLS certificate"
# ---------------------------------------------------------------
# A private CA signs the server certificate. The CA certificate goes into
# Vercel as DATABASE_CA_CERT, so the app verifies the server it connects to
# rather than trusting anything that answers on port 5432.
mkdir -p "$SSL_DIR"
if [[ ! -f "$SSL_DIR/server.key" ]]; then
  openssl req -new -x509 -days 3650 -nodes -newkey rsa:4096 \
    -keyout "$SSL_DIR/ca.key" -out "$SSL_DIR/ca.crt" \
    -subj "/CN=RCI Conference DB CA" >/dev/null 2>&1

  openssl req -new -nodes -newkey rsa:2048 \
    -keyout "$SSL_DIR/server.key" -out "$SSL_DIR/server.csr" \
    -subj "/CN=${PUBLIC_HOST}" >/dev/null 2>&1

  cat > "$SSL_DIR/server.ext" <<EXT
subjectAltName = IP:${PUBLIC_HOST}
extendedKeyUsage = serverAuth
EXT

  openssl x509 -req -in "$SSL_DIR/server.csr" -days 3650 \
    -CA "$SSL_DIR/ca.crt" -CAkey "$SSL_DIR/ca.key" -CAcreateserial \
    -extfile "$SSL_DIR/server.ext" -out "$SSL_DIR/server.crt" >/dev/null 2>&1

  chown -R postgres:postgres "$SSL_DIR"
  chmod 600 "$SSL_DIR"/*.key
  chmod 644 "$SSL_DIR"/*.crt
  echo "Certificate issued for ${PUBLIC_HOST}"
else
  echo "Certificate already present — keeping it"
fi

# ---------------------------------------------------------------
say "Configuring PostgreSQL"
# ---------------------------------------------------------------
set_conf() {
  local key=$1 val=$2
  if grep -qE "^#?\s*${key}\s*=" "$PGCONF"; then
    sed -i -E "s|^#?\s*${key}\s*=.*|${key} = ${val}|" "$PGCONF"
  else
    echo "${key} = ${val}" >> "$PGCONF"
  fi
}

set_conf listen_addresses "'*'"
set_conf ssl "on"
set_conf ssl_cert_file "'${SSL_DIR}/server.crt'"
set_conf ssl_key_file "'${SSL_DIR}/server.key'"
set_conf ssl_ca_file "'${SSL_DIR}/ca.crt'"
set_conf password_encryption "'scram-sha-256'"
# 4 GB box shared with nothing else heavy.
set_conf shared_buffers "512MB"
set_conf effective_cache_size "2GB"
set_conf max_connections "100"
# Log slow queries so a problem is visible before it is a complaint.
set_conf log_min_duration_statement "2000"

# Only TLS connections from outside; local socket stays peer-authenticated.
if ! grep -q "RCI conference app" "$PGHBA"; then
  cat >> "$PGHBA" <<HBA

# RCI conference app — TLS only, from anywhere (Vercel has no fixed egress IP)
hostssl ${DB_NAME}    ${DB_USER}    0.0.0.0/0    scram-sha-256
hostssl ${DB_NAME}    ${DB_USER}    ::/0         scram-sha-256
# Plaintext from outside is refused outright.
host    all           all           0.0.0.0/0    reject
host    all           all           ::/0         reject
HBA
fi

systemctl restart postgresql

# ---------------------------------------------------------------
say "Creating the database and application role"
# ---------------------------------------------------------------
PW_FILE="/root/.rci-db-password"
if [[ -f "$PW_FILE" ]]; then
  DB_PASS="$(cat "$PW_FILE")"
  echo "Re-using the existing application password"
else
  DB_PASS="$(openssl rand -base64 33 | tr -d '/+=' | head -c 40)"
  umask 077; echo -n "$DB_PASS" > "$PW_FILE"
  echo "Generated a new application password"
fi

sudo -u postgres psql -v ON_ERROR_STOP=1 >/dev/null <<SQL
DO \$\$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${DB_USER}') THEN
    CREATE ROLE ${DB_USER} LOGIN;
  END IF;
END \$\$;
ALTER ROLE ${DB_USER} WITH PASSWORD '${DB_PASS}';
SELECT 'CREATE DATABASE ${DB_NAME} OWNER ${DB_USER}'
  WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}')\gexec
SQL

sudo -u postgres psql -d "$DB_NAME" -v ON_ERROR_STOP=1 >/dev/null <<SQL
ALTER DATABASE ${DB_NAME} OWNER TO ${DB_USER};
GRANT ALL ON SCHEMA public TO ${DB_USER};
SQL

# ---------------------------------------------------------------
say "Applying the schema"
# ---------------------------------------------------------------
SCHEMA="$(dirname "$(readlink -f "$0")")/001_schema.sql"
if [[ -f "$SCHEMA" ]]; then
  sudo -u postgres psql -d "$DB_NAME" -q -v ON_ERROR_STOP=1 -f "$SCHEMA"
  sudo -u postgres psql -d "$DB_NAME" -q -c \
    "GRANT ALL ON ALL TABLES IN SCHEMA public TO ${DB_USER};
     GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO ${DB_USER};"
  echo "Schema applied"
else
  warn "001_schema.sql not found beside this script — apply it manually"
fi

# ---------------------------------------------------------------
say "Firewall and brute-force protection"
# ---------------------------------------------------------------
# Add rules; never replace an existing ruleset. This server may be running
# something else, and enabling a default-deny firewall with only these two
# ports open would cut it off. If ufw is already active we only add 5432;
# if it is inactive we leave it inactive rather than switching it on and
# silently blocking a service nobody told us about.
ufw allow 22/tcp   >/dev/null 2>&1 || true
ufw allow 5432/tcp >/dev/null 2>&1 || true
if ufw status 2>/dev/null | head -1 | grep -qi "Status: active"; then
  echo "ufw already active — added 5432, left the rest of the ruleset alone"
else
  warn "ufw is inactive and was left that way. Nothing else was changed."
  warn "To enable it later:  sudo ufw allow 22/tcp && sudo ufw allow 5432/tcp && sudo ufw enable"
fi

cat > /etc/fail2ban/jail.d/postgresql.conf <<'JAIL'
[postgresql]
enabled  = true
port     = 5432
filter   = postgresql
logpath  = /var/log/postgresql/postgresql-*.log
maxretry = 6
bantime  = 3600
findtime = 600
JAIL

cat > /etc/fail2ban/filter.d/postgresql.conf <<'FILTER'
[Definition]
failregex = .*FATAL:\s+password authentication failed for user.*<HOST>.*
            .*FATAL:\s+no pg_hba.conf entry for host "<HOST>".*
ignoreregex =
FILTER
systemctl restart fail2ban || warn "fail2ban did not restart — check it manually"

# ---------------------------------------------------------------
say "Nightly backup"
# ---------------------------------------------------------------
mkdir -p "$BACKUP_DIR"
cat > /usr/local/bin/rci-backup <<BACKUP
#!/usr/bin/env bash
set -euo pipefail
sudo -u postgres pg_dump -Fc ${DB_NAME} \
  > ${BACKUP_DIR}/rci-\$(date +%Y%m%d-%H%M).dump
find ${BACKUP_DIR} -name 'rci-*.dump' -mtime +14 -delete
BACKUP
chmod +x /usr/local/bin/rci-backup
( crontab -l 2>/dev/null | grep -v rci-backup; echo "20 2 * * * /usr/local/bin/rci-backup" ) | crontab -
/usr/local/bin/rci-backup && echo "First backup taken"

# ---------------------------------------------------------------
say "Done — put these into Vercel"
# ---------------------------------------------------------------
cat <<OUT

  DATABASE_URL
  postgresql://${DB_USER}:${DB_PASS}@${PUBLIC_HOST}:5432/${DB_NAME}?sslmode=verify-full

  DATABASE_CA_CERT  (paste the whole block, including both BEGIN/END lines)
$(sed 's/^/  /' "$SSL_DIR/ca.crt")

  AUTH_SECRET
  $(openssl rand -base64 48)

The application password is also saved at ${PW_FILE}.
Backups run nightly at 02:20 into ${BACKUP_DIR}, kept 14 days.

OUT
