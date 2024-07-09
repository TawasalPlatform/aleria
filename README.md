# Project Setup Instructions

## Prepare Environments

Before starting with the project, you need to set up the environment variables.

```bash
# Copy example environment files to create your own
cp env.example .env
cp env.trigger.example .env.trigger
cp web/env.example web/.env
cp drizzle/env.example drizzle/.env
cp jobs/env.example jobs/.env
```

## Bootstrap storage services and triggerdev

```bash
# start clickhouse, triggerdev, minio, postgres with exposed 5432
docker compose -f docker-compose-dev.yml up -d
```

## Launch Web Application

Navigate to the `web` directory and run the development server.

```bash
cd web
npm run dev
```

## Launch Jobs and Point Trigger to Jobs

Navigate to the `jobs` directory, run the jobs service, and then point the trigger to it.

```bash
# Start jobs service and point trigger to jobs service
cd jobs
npm run dev
```

ok, v7 go
