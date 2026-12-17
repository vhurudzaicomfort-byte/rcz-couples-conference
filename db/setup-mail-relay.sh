#!/usr/bin/env bash
#
# Installs a small mail relay on the GoDaddy VPS.
#
#   sudo bash setup-mail-relay.sh
#
# Why this exists: GoDaddy's SMTP relay (n1smtpout.europe.secureserver.net)
# accepts mail only from GoDaddy server addresses. The website runs on
# Vercel, which is not one, so it cannot send through the relay directly.
# This service runs ON the VPS — a GoDaddy address — and accepts a signed
# request from the website, then hands the message to the relay.
#
# It is deliberately tiny and does one thing. It will not send a message
# that is not signed with the shared secret, it accepts only the fields it
# needs, and it never relays to an address the caller did not supply, so it
# cannot be turned into an open relay.

set -euo pipefail

APP_DIR=/opt/rci-mailer
SMTP_HOST="${SMTP_HOST:-n1smtpout.europe.secureserver.net}"
SMTP_PORT="${SMTP_PORT:-25}"
MAIL_FROM="${MAIL_FROM:-no-reply@rci-couplesconference2027.com}"
PORT="${PORT:-8787}"

say() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }

if [[ $EUID -ne 0 ]]; then echo "Run with sudo." >&2; exit 1; fi

say "Installing Node.js and nginx"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq nodejs npm nginx certbot python3-certbot-nginx >/dev/null

say "Creating the relay service"
mkdir -p "$APP_DIR"

TOKEN_FILE=/root/.rci-mail-token
if [[ -f "$TOKEN_FILE" ]]; then
  TOKEN="$(cat "$TOKEN_FILE")"
else
  TOKEN="$(openssl rand -base64 36 | tr -d '/+=' | head -c 44)"
  umask 077; echo -n "$TOKEN" > "$TOKEN_FILE"
fi

cat > "$APP_DIR/package.json" <<'PKG'
{
  "name": "rci-mailer",
  "private": true,
  "type": "commonjs",
  "dependencies": { "nodemailer": "^6.9.14" }
}
PKG

cat > "$APP_DIR/server.js" <<'SRV'
/**
 * Minimal mail relay for the conference website.
 *
 * POST /send
 *   Authorization: Bearer <MAIL_TOKEN>
 *   { "to": "...", "subject": "...", "text": "...", "html": "..." }
 *
 * Refuses anything unsigned, caps the body, and sends only to the single
 * address given. Listens on localhost; nginx terminates TLS in front.
 */
const http = require("http");
const nodemailer = require("nodemailer");

const TOKEN = process.env.MAIL_TOKEN;
const PORT = Number(process.env.PORT || 8787);
const MAX_BODY = 256 * 1024;

const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 25),
  secure: false,
  tls: { rejectUnauthorized: false },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

http
  .createServer((req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      return send(res, 200, { ok: true });
    }
    if (req.method !== "POST" || req.url !== "/send") {
      return send(res, 404, { error: "not found" });
    }
    const auth = req.headers.authorization || "";
    if (!TOKEN || auth !== `Bearer ${TOKEN}`) {
      return send(res, 401, { error: "unauthorized" });
    }

    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", async () => {
      let payload;
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        return send(res, 400, { error: "invalid json" });
      }
      const { to, subject, text, html } = payload || {};
      if (
        typeof to !== "string" ||
        !/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(to) ||
        typeof subject !== "string" ||
        subject.length > 300
      ) {
        return send(res, 422, { error: "bad recipient or subject" });
      }
      try {
        const info = await transport.sendMail({
          from: process.env.MAIL_FROM,
          to,
          subject,
          text: typeof text === "string" ? text.slice(0, 100000) : undefined,
          html: typeof html === "string" ? html.slice(0, 200000) : undefined,
        });
        return send(res, 200, { ok: true, id: info.messageId });
      } catch (err) {
        console.error("[mailer]", err && err.message);
        return send(res, 502, { error: "send failed" });
      }
    });
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`[mailer] listening on 127.0.0.1:${PORT}`);
  });
SRV

cd "$APP_DIR"
npm install --omit=dev --silent >/dev/null 2>&1 || npm install --production --silent

say "Registering the service"
cat > /etc/systemd/system/rci-mailer.service <<UNIT
[Unit]
Description=RCI conference mail relay
After=network.target

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
Environment=PORT=${PORT}
Environment=SMTP_HOST=${SMTP_HOST}
Environment=SMTP_PORT=${SMTP_PORT}
Environment=MAIL_FROM=${MAIL_FROM}
Environment=MAIL_TOKEN=${TOKEN}
ExecStart=/usr/bin/node ${APP_DIR}/server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable --now rci-mailer
sleep 2
systemctl is-active --quiet rci-mailer && echo "relay running" || journalctl -u rci-mailer -n 20 --no-pager

say "Done"
cat <<OUT

  Add these to Vercel:

  MAIL_RELAY_URL
  http://$(hostname -I | awk '{print $1}'):${PORT}/send

  MAIL_RELAY_TOKEN
  ${TOKEN}

  The token is also saved at ${TOKEN_FILE}.

  Note: this listens on localhost only. To reach it from Vercel, either put
  nginx in front with a certificate for a subdomain, or open ${PORT} and
  bind publicly. Run setup-mail-relay-public.sh for the nginx + TLS step.

OUT
