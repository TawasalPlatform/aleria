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

## Bootstrap Trigger.dev and PostgreSQL

To run the Trigger.dev and PostgreSQL services, use Docker Compose.

```bash
# Start triggerdotdev service
docker-compose -f docker-compose-dev.yml up triggerdotdev -d

# Start aleria-db (PostgreSQL) service
docker-compose -f docker-compose-dev.yml up aleria-db -d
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
# Start jobs service
cd jobs
bun run dev

# Point trigger to jobs service
npx @trigger.dev/cli@latest dev -p 4444
```
