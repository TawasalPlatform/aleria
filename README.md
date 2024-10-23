# LFG

```bash
cp env.local.example .env
```

## trigger, postgres, clickhouse, minio

```bash
# start clickhouse, triggerdev, minio, postgres with exposed 5432
docker compose -f docker-compose-dev.yml up -d
```

## launch services

```bash
cd web
npm run dev
```

## shit we can't control

- auth on ngrok.com
  - https://dashboard.ngrok.com/get-started/setup
- install by setup
- ngrok config add-authtoken ...

after that you can use trigger 👍

```bash
cd jobs
npm run dev:node
npm run dev:trigger
```

```bash
cd actions
npm run dev
```

```bash
cd ws
npm run dev
```

```bash
cd upload
npm run dev
```

```bash
cd upload
npm run dev
```

ok, v8 go
