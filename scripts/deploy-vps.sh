#!/usr/bin/env sh
set -eu

if [ ! -f .env.production ]; then
  echo "Missing .env.production. Copy .env.production.example and configure it first."
  exit 1
fi

if grep -Eq 'replace-with|example\.com' .env.production; then
  echo "Refusing to deploy .env.production because it contains placeholder values."
  exit 1
fi

docker compose pull postgres caddy
docker compose up -d --build postgres app caddy

echo "Waiting for application health..."
i=0
until curl -fsS "http://127.0.0.1:3000/api/v1/health" >/dev/null 2>&1; do
  i=$((i + 1))
  if [ "$i" -ge 60 ]; then
    echo "Application did not become healthy."
    docker compose logs --tail=200 app
    exit 1
  fi
  sleep 2
done

echo "Deployment is healthy."
