/* eslint-disable @typescript-eslint/no-require-imports */
const { spawnSync } = require("node:child_process");

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return value;
}

const databaseUrl = required("DATABASE_URL");
const authSecret = required("AUTH_SECRET");
const rateLimitSecret = required("RATE_LIMIT_SECRET");
const nextAuthUrl = required("NEXTAUTH_URL");
const publicUrl = required("NEXT_PUBLIC_SITE_URL");

if (authSecret.length < 32) {
  console.error("AUTH_SECRET must be at least 32 characters.");
  process.exit(1);
}
if (rateLimitSecret.length < 32) {
  console.error("RATE_LIMIT_SECRET must be at least 32 characters.");
  process.exit(1);
}
for (const [name, value] of [["NEXTAUTH_URL", nextAuthUrl], ["NEXT_PUBLIC_SITE_URL", publicUrl]]) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    console.error(`${name} must be an absolute HTTPS URL in production.`);
    process.exit(1);
  }
  if (parsed.protocol !== "https:") {
    console.error(`${name} must use HTTPS in production.`);
    process.exit(1);
  }
}
if (!/^postgres(?:ql)?:\/\//.test(databaseUrl)) {
  console.error("DATABASE_URL must use the PostgreSQL protocol.");
  process.exit(1);
}

const migrate = spawnSync(process.execPath, [
  "node_modules/prisma/build/index.js",
  "migrate",
  "deploy",
], {
  stdio: "inherit",
  env: process.env,
});
if (migrate.status !== 0) process.exit(migrate.status ?? 1);

const start = spawnSync("node", ["server.js"], {
  stdio: "inherit",
  env: process.env,
});
process.exit(start.status ?? 1);
