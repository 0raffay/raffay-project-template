---
doc: vm-deployment
kind: rules
copy-to: docs/guidelines/vm-deployment.md
applies-to: deploy/, .github/workflows/deploy*.yml, the staging and production VMs
read-when: setting up a server, deploying, rolling back, restoring a backup, or handling an incident
---

# VM Deployment

Staging and production each run on **one Linux VM** with Docker Compose (`docker.md`). CI builds the
images; the VM only pulls and runs them. Deploys are one command, rollbacks are one command, backups run
nightly and are **restored for real** on a schedule.

## 1. Environments

| | Staging | Production |
|---|---|---|
| Trigger | every push to `main` | a `v*` tag |
| Image tag | `staging` + `<sha>` | `<version>` + `<sha>` |
| Data | fictional seed data | real |
| Providers | sandbox/test modes | live |
| Host | `staging.<domain>` | `app.<domain>` (+ `<domain>` for marketing) |
| Size to start | 2 vCPU / 4 GB | 2–4 vCPU / 8 GB, scale up when CPU or memory stays above ~70% |

## 2. Server setup (once per VM)

Ubuntu LTS. Do these in order and record them in `deploy/SERVER.md` (provider, IP, size, date):

1. **Access:** create a `deploy` user with sudo; SSH keys only (`PasswordAuthentication no`,
   `PermitRootLogin no`).
2. **Firewall:** `ufw` allow 22 (or a restricted source), 80, 443 (tcp + udp). Everything else closed.
   Docker-published ports bypass ufw, so publish nothing but `web`'s 80/443.
3. **Updates:** `unattended-upgrades` for security patches; `fail2ban` for SSH.
4. **Docker:** Docker Engine + compose plugin from Docker's repository; add `deploy` to the `docker` group;
   `/etc/docker/daemon.json` with `"log-driver": "json-file", "log-opts": { "max-size": "20m", "max-file": "5" }`.
5. **Swap:** 2–4 GB swap file (protects against build-free memory spikes).
6. **App folder:** `/opt/<project>/` containing `docker-compose.prod.yml`, `.env` (`chmod 600`, owner
   `deploy`), `scripts/` (deploy, rollback, restore). Nothing else.
7. **Registry login:** `docker login ghcr.io` with a read-only token.
8. **DNS:** A/AAAA records for the hosts → VM. For email: SPF, DKIM (from the SMTP provider), DMARC
   (`p=quarantine` once verified).
9. **First boot:** `docker compose up -d postgres redis` → `docker compose run --rm migrate` →
   `docker compose up -d` → check `https://<host>/api/health`.

## 3. Deploy pipeline (`.github/workflows/deploy.yml`)

```
build (both images, tagged) → push to ghcr → ssh deploy@<vm> /opt/<project>/scripts/deploy.sh <tag>
→ wait for /api/health → smoke check → done (or automatic rollback)
```

`scripts/deploy.sh <tag>`:
```bash
set -euo pipefail
cd /opt/<project>
PREV=$(grep '^IMAGE_TAG=' .env | cut -d= -f2)
sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$1/" .env
docker compose pull
docker compose run --rm migrate                     # fails → stop here, old containers still running
docker compose up -d --remove-orphans
for i in $(seq 1 30); do
  curl -fsS "https://$APP_HOST/api/health" >/dev/null && { echo "healthy"; docker image prune -f; exit 0; }
  sleep 2
done
echo "unhealthy → rolling back to $PREV"; sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$PREV/" .env
docker compose up -d; exit 1
```
- Secrets for CI: SSH private key (deploy user), VM host key (pinned in `known_hosts`), registry push
  token. App secrets stay on the VM.
- Production deploys use a GitHub **environment** with required reviewers (a person approves the tag deploy).
- Brief restarts (seconds) are acceptable by default. If the specs require zero downtime, run two `api`
  replicas behind Caddy's load balancing and restart them one at a time.

### Migrations must be backward compatible
The migration runs **before** the new code starts, while the old code is still serving. So a migration may
only add (columns nullable or with defaults, new tables, new indexes created concurrently). Renames and
drops follow expand → migrate → contract across releases (`task-recipes.md` recipe 4). A rollback never
needs a down-migration.

## 4. Rollback

`scripts/deploy.sh <previous-tag>` (previous tags are listed in GitHub releases). Because migrations are
backward compatible, the old image runs on the new schema. If data was damaged: restore (§5) after deciding
with the product owner what data loss is acceptable.

## 5. Backups & restore

| What | How | Retention |
|---|---|---|
| Postgres | `backup` container: nightly `pg_dump -Fc`, encrypted (`age`), uploaded to an S3-compatible bucket in **another provider/region** | 7 daily, 4 weekly, 6 monthly |
| Files (s3 driver) | bucket versioning + lifecycle rules (or nightly `rclone sync` to the backup bucket) | 30 days of versions |
| Files (local driver, small apps) | the `storage/` volume is included in the nightly backup tarball | as Postgres |
| Redis | AOF on the volume; not backed up (queues are rebuildable; nothing permanent lives only in Redis) | — |
| `.env` | the team password manager | — |

- The backup image (`deploy/backup/Dockerfile`) contains the backup and restore scripts. Backup success and
  failure are reported (healthchecks.io-style ping or the error tracker) — a silent failed backup is an
  incident.
- **Restore test monthly on staging:** `scripts/restore.sh <backup-file>` into a fresh database, start the app
  against it, spot-check. Record the date and duration in `deploy/SERVER.md`. An untested backup doesn't
  count.

## 6. Monitoring

| Signal | Tool | Alert |
|---|---|---|
| Uptime | external monitor on `https://<host>/api/health` every minute | 2 failures → notify |
| Errors | Sentry / GlitchTip (`error-handling-logging.md` §4) | new issue, spike |
| Backups | ping per run | missed run |
| Disk, CPU, memory | provider metrics or `node_exporter` + Grafana Cloud free tier | disk > 80%, memory > 90% |
| TLS | Caddy renews automatically; the uptime monitor checks expiry | < 14 days |
| Queues | Bull Board (platform admin) | failed jobs spike (error tracker) |

Logs: `docker compose logs -f api --since 10m`, filtered by `requestId` with `jq`. Optional shipping to
Loki/Grafana when more than one VM exists.

## 7. Runbook

| Situation | Do |
|---|---|
| Site down | `docker compose ps` → `docker compose logs --tail 200 <service>` → restart the service → if a deploy caused it, roll back (§4) |
| 5xx spike after deploy | roll back first, investigate second |
| Disk full | `docker system prune` (images), check log rotation, check `pgdata` growth, then resize the disk |
| DB slow | `pg_stat_statements` top queries, missing indexes (`typeorm.md` gotchas), then scale the VM |
| Secret leaked | rotate it at the provider → update `.env` → `docker compose up -d` → check logs for misuse → note it |
| Restore needed | stop `api`/`worker` → `scripts/restore.sh` → migrate → start → verify → announce |

## 8. Checklist before go-live

- [ ] Server setup §2 done and recorded in `deploy/SERVER.md`.
- [ ] Production `.env` complete (validation passes at boot), secrets in the password manager.
- [ ] DNS + TLS working on all hosts; email SPF/DKIM/DMARC passing.
- [ ] Deploy + rollback tested on staging with the real scripts.
- [ ] Backup ran, **restore tested**, monitoring and alerts reach a person.
- [ ] Swagger off, seed data absent, providers in live mode, rate limits on.
