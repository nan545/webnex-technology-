import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("VPS deployment files define a PostgreSQL, app, and Caddy stack", async () => {
  const compose = await readFile("compose.yaml", "utf8");
  const dockerfile = await readFile("Dockerfile", "utf8");
  const nextConfig = await readFile("next.config.ts", "utf8");
  const caddy = await readFile("Caddyfile", "utf8");
  const env = await readFile(".env.production.example", "utf8");

  assert.match(compose, /postgres:16-alpine/);
  assert.match(compose, /127\.0\.0\.1:3000:3000/);
  assert.match(compose, /postgres_data:/);
  assert.match(nextConfig, /output:\s*"standalone"/);
  assert.match(dockerfile, /scripts\/vps-entrypoint\.js/);
  assert.match(caddy, /reverse_proxy app:3000/);
  assert.match(caddy, /Strict-Transport-Security/);
  assert.match(env, /AUTH_SECRET=/);
  assert.match(env, /RATE_LIMIT_SECRET=/);
  assert.match(env, /OBJECT_STORAGE_DRIVER=database/);
});
