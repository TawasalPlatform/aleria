# Project Setup Instructions

## Prepare Environments

Before starting with the project, you need to set up the environment variables.

```bash
# Copy example environment files to create your own
cp env.example .env
cp web/env.example web/.env
cp ws/env.example ws/.env
cp db/env.example db/.env
cp jobs/env.example jobs/.env
cp actions/env.example actions/.env
```

## Bootstrap storage services, zitadel and triggerdev

```bash
# start clickhouse, triggerdev, minio, zitadel, postgres with exposed 5432
docker compose -f docker-compose-dev.yml up -d
```

## Launch Web Application

Navigate to the `web` directory and run the development server.

```bash
cd web
npm run dev
```

## Launch Jobs, Actions, Ws services

Navigate to the service directory, run the service

```bash
cd jobs
npm run dev
```

```bash
cd actions
npm run dev
```

```bash
cd ws
npm run dev
```

ok, v8 go
