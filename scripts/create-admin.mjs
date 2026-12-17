#!/usr/bin/env node
/**
 * Creates or updates a staff account for the admin console.
 *
 *   DATABASE_URL=... node scripts/create-admin.mjs \
 *       --email rex@example.org --name "Rex Garatidye" --role TREASURER
 *
 * The password is read from stdin (or generated if none is given) so it never
 * lands in your shell history or in the process list.
 *
 * Roles: SUPER_ADMIN | TREASURER | SECRETARY | LOGISTICS | VIEWER
 */

import { createInterface } from "node:readline/promises";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import pg from "pg";

const ROLES = ["SUPER_ADMIN", "TREASURER", "SECRETARY", "LOGISTICS", "VIEWER"];

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const email = arg("email");
const name = arg("name");
const role = (arg("role") ?? "VIEWER").toUpperCase();

if (!email || !name) {
  console.error(
    'Usage: node scripts/create-admin.mjs --email <email> --name "<name>" [--role ROLE]',
  );
  console.error(`Roles: ${ROLES.join(" | ")}`);
  process.exit(1);
}
if (!ROLES.includes(role)) {
  console.error(`Unknown role "${role}". Use one of: ${ROLES.join(" | ")}`);
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const ssl = process.env.DATABASE_CA_CERT
  ? { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, "\n"), rejectUnauthorized: true }
  : ["off", "disable", "false"].includes((process.env.DATABASE_SSL ?? "").toLowerCase())
    ? undefined
    : { rejectUnauthorized: false };

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl });

let password = arg("password");
let generated = false;

if (!password) {
  if (process.stdin.isTTY) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    password = await rl.question(`Password for ${email} (blank to generate): `);
    rl.close();
  }
  if (!password) {
    password = randomBytes(12).toString("base64url");
    generated = true;
  }
}

if (password.length < 10) {
  console.error("Use a password of at least 10 characters.");
  process.exit(1);
}

await client.connect();
try {
  const hash = await bcrypt.hash(password, 12);
  const res = await client.query(
    `INSERT INTO admin_user (email, name, password_hash, role, active)
     VALUES (lower($1), $2, $3, $4, true)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           active = true
     RETURNING id, email, role, (xmax = 0) AS created`,
    [email, name, hash, role],
  );
  const row = res.rows[0];
  console.log(
    `${row.created ? "Created" : "Updated"} ${row.email} as ${row.role}`,
  );
  if (generated) {
    console.log(`\n  Password: ${password}\n`);
    console.log("Store it in a password manager now — it is not shown again.");
  }
} finally {
  await client.end();
}
