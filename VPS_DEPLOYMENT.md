# InterServer VPS deployment

## Server requirements

- Ubuntu 22.04 or 24.04, 2 GB RAM minimum
- Docker Engine and Docker Compose plugin
- DNS A/AAAA records for the public domain
- Ports 80 and 443 open
- SSH access as a non-root user with Docker permission

## One-time server setup

```bash
sudo apt update
sudo apt install -y git curl ca-certificates
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker "$USER"
newgrp docker
git clone https://github.com/nan545/webnex-technology-.git webnex
cd webnex
cp .env.production.example .env.production
```

Edit `.env.production`. Set the real domain, public HTTPS URLs, PostgreSQL password,
stable `AUTH_SECRET`, and separate `RATE_LIMIT_SECRET`. Never commit `.env.production`.

Configure DNS before deployment so Caddy can issue HTTPS certificates.

## Deploy

```bash
docker compose pull postgres caddy
docker compose up -d --build postgres app caddy
docker compose ps
docker compose logs --tail=200 app
curl -fsS http://127.0.0.1:3000/api/v1/health
```

The application container runs `prisma migrate deploy` before `server.js` starts.
The initial migration creates the database schema. Stop and back up before applying
future migrations to a database that contains production data.

## Database seed and first administrator

After the first successful deployment:

```bash
docker compose exec app npm run db:seed
docker compose exec app npm run admin:bootstrap
```

The bootstrap command is interactive. Run it once over a secure terminal.

## Backups

Create a PostgreSQL backup:

```bash
mkdir -p backups
docker compose exec -T postgres pg_dump \
  -U webnex -d webnex --format=custom \
  --file=/backups/webnex-$(date -u +%Y%m%dT%H%M%SZ).dump
```

Store backups outside the VPS using encrypted object storage or a separate server.
Database media uses `OBJECT_STORAGE_DRIVER=database`, so the database dump includes
media object data. Test restore quarterly:

```bash
# Stop application writes first.
docker compose stop app
docker compose exec -T postgres dropdb --if-exists -U webnex webnex_restore
docker compose exec -T postgres createdb -U webnex webnex_restore
cat backups/<backup-file>.dump | docker compose exec -T postgres pg_restore \
  --clean --if-exists --no-owner -U webnex -d webnex_restore
docker compose exec -T postgres psql -U webnex -d postgres \
  -c 'ALTER DATABASE webnex RENAME TO webnex_old;'
docker compose exec -T postgres psql -U webnex -d postgres \
  -c 'ALTER DATABASE webnex_restore RENAME TO webnex;'
docker compose start app
```

## Updates

```bash
git pull --ff-only origin main
./scripts/deploy-vps.sh
docker compose ps
```

## Reverse proxy and firewall

Caddy terminates HTTPS and forwards requests to the application over the private
Docker network. Allow ports 22, 80, and 443. Do not publish PostgreSQL or app
ports externally.
