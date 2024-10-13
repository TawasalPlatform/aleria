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

```bash
cd upload
npm run dev
```

ok, v8 go
