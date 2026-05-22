# AGENT_CONTEXT — Infrastructure
**Agent Role:** Infrastructure (OpenCode Agent-1)  
**Reads:** This file + MASTER_CONTEXT.md only  
**Does NOT need:** ERD, API Contract, UI Spec

---

## Your Responsibility

Setup dan konfigurasi seluruh infrastruktur OMNITEK ERP di environment Docker. Kamu bertanggung jawab atas semua yang berjalan di bawah application layer — server, container, network, storage, dan proxy.

---

## VM Layout

```
VM-1 : 192.168.1.10  (App Server)
VM-2 : 192.168.1.20  (Database)
VM-3 : 192.168.1.30  (Storage)
```

> Gunakan internal network `omnitek-net` untuk komunikasi antar VM.

---

## Task List

### VM-1 — Docker Compose (App Server)

Buat `docker-compose.yml` dengan services berikut:

**1. nginx**
- Image: `nginx:alpine`
- Ports: `80:80`, `443:443`
- Volumes: `./nginx/conf.d:/etc/nginx/conf.d`, `./certbot:/etc/letsencrypt`
- Depends on: `laravel`, `nextjs`

**2. laravel (php-fpm)**
- Build dari `./docker/laravel/Dockerfile`
- Base image: `php:8.3-fpm-alpine`
- Extensions wajib: `pdo_pgsql`, `redis`, `bcmath`, `gd`, `intl`, `zip`, `pcntl`
- Working dir: `/var/www/html`
- Volumes: `./backend:/var/www/html`
- Environment: lihat section ENV vars

**3. nextjs**
- Build dari `./docker/nextjs/Dockerfile`
- Base image: `node:20-alpine`
- Build mode: `standalone` — `next build` output ke `.next/standalone`
- Port internal: `3000`
- Volumes: `./frontend:/app`

**4. redis**
- Image: `redis:7-alpine`
- Port internal only: `6379` (tidak expose ke host)
- Persistence: `appendonly yes`
- Volumes: `redis_data:/data`

**5. horizon (Laravel queue worker)**
- Build: sama dengan laravel image
- Command: `php artisan horizon`
- Depends on: `laravel`, `redis`
- Restart policy: `unless-stopped`

**6. scheduler (Laravel cron)**
- Build: sama dengan laravel image
- Command: `php artisan schedule:work`
- Restart policy: `unless-stopped`

---

### VM-2 — PostgreSQL + PgBouncer

**PostgreSQL:**
- Image: `postgres:15-alpine`
- Port: `5432` (internal network only — tidak expose ke internet)
- Database: `omnitek_erp`
- Volumes: `pgdata:/var/lib/postgresql/data`
- Config: `max_connections=200`, `shared_buffers=256MB`, `work_mem=4MB`

**PgBouncer:**
- Image: `edoburu/pgbouncer`
- Port: `5433` (App server connect ke 5433, bukan 5432 langsung)
- Mode: `transaction` pooling
- Pool size: `20` per database
- Config file: `pgbouncer.ini`

```ini
[databases]
omnitek_erp = host=postgres port=5432 dbname=omnitek_erp

[pgbouncer]
listen_port = 5433
listen_addr = 0.0.0.0
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 100
default_pool_size = 20
```

---

### VM-3 — MinIO

**MinIO:**
- Image: `minio/minio:latest`
- Ports: `9000` (API), `9001` (Console)
- Command: `server /data --console-address ":9001"`
- Volumes: `minio_data:/data`
- Buckets yang harus dibuat saat startup:
  - `omnitek-documents` (invoice PDF, bill PDF)
  - `omnitek-receipts` (expense receipts)
  - `omnitek-reports` (generated reports)
  - `omnitek-backups` (database backups)

**MinIO bucket policy:**
- `omnitek-documents` → private
- `omnitek-receipts` → private
- `omnitek-reports` → private
- `omnitek-backups` → private (no public access)

---

### NGINX Configuration

**File: `nginx/conf.d/app.conf`**

```nginx
# Laravel API
server {
    listen 80;
    server_name api.omnitek.internal;
    root /var/www/html/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass laravel:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_read_timeout 300;
    }

    location ~ /\.ht {
        deny all;
    }

    # Upload limit untuk receipt files
    client_max_body_size 10M;
}

# Next.js Frontend
server {
    listen 80;
    server_name erp.omnitek.internal;

    location / {
        proxy_pass http://nextjs:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

### Backup Strategy

**Script: `scripts/backup.sh`**

```bash
#!/bin/bash
# Daily PostgreSQL backup to MinIO
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="omnitek_erp_${TIMESTAMP}.sql.gz"

pg_dump -h 192.168.1.20 -p 5432 -U omnitek omnitek_erp | gzip > /tmp/${BACKUP_FILE}
mc cp /tmp/${BACKUP_FILE} minio/omnitek-backups/postgres/${BACKUP_FILE}
rm /tmp/${BACKUP_FILE}

# Retain last 30 days only
mc rm --recursive --force --older-than 30d minio/omnitek-backups/postgres/
```

**Cron:** Run via Laravel Scheduler daily at 02:00 WIB

---

## Environment Variables — VM-1

```env
# App
APP_NAME="OMNITEK ERP"
APP_ENV=production
APP_KEY=           # generate via: php artisan key:generate
APP_URL=http://api.omnitek.internal

# Database (connect via PgBouncer)
DB_CONNECTION=pgsql
DB_HOST=192.168.1.20
DB_PORT=5433
DB_DATABASE=omnitek_erp
DB_USERNAME=omnitek
DB_PASSWORD=

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=

# Queue
QUEUE_CONNECTION=redis
HORIZON_PREFIX=omnitek_horizon

# Storage (MinIO)
FILESYSTEM_DISK=minio
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=omnitek-documents
AWS_ENDPOINT=http://192.168.1.30:9000
AWS_USE_PATH_STYLE_ENDPOINT=true

# Mail (untuk approval notifications)
MAIL_MAILER=smtp
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=erp@omnitek.id
MAIL_FROM_NAME="OMNITEK ERP"

# Sanctum
SANCTUM_STATEFUL_DOMAINS=erp.omnitek.internal
SESSION_DOMAIN=.omnitek.internal
```

---

## Docker Network

```yaml
networks:
  omnitek-net:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

Semua containers di VM-1 join `omnitek-net`. VM-2 dan VM-3 accessible via IP internal.

---

## Health Checks

Tambahkan health check di setiap service:

```yaml
# Laravel
healthcheck:
  test: ["CMD", "php-fpm-healthcheck"]
  interval: 30s
  timeout: 10s
  retries: 3

# PostgreSQL
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U omnitek -d omnitek_erp"]
  interval: 10s
  timeout: 5s
  retries: 5

# Redis
healthcheck:
  test: ["CMD", "redis-cli", "ping"]
  interval: 10s
  timeout: 5s
  retries: 3
```

---

## Deliverables

Kamu harus deliver file-file berikut:

```
infrastructure/
├── docker-compose.yml              (VM-1)
├── docker-compose.db.yml           (VM-2)
├── docker-compose.storage.yml      (VM-3)
├── docker/
│   ├── laravel/
│   │   └── Dockerfile
│   └── nextjs/
│       └── Dockerfile
├── nginx/
│   └── conf.d/
│       └── app.conf
├── scripts/
│   └── backup.sh
└── .env.example
```

---

## Done Criteria

- [ ] `docker-compose up -d` di VM-1 berhasil tanpa error
- [ ] Laravel dapat connect ke PostgreSQL via PgBouncer
- [ ] Laravel dapat connect ke Redis
- [ ] Next.js ter-serve di port 3000, NGINX proxy berjalan
- [ ] MinIO buckets terbuat dan accessible dari Laravel
- [ ] Health checks semua service: healthy
- [ ] Backup script dapat dijalankan manual tanpa error
