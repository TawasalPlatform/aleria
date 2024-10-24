# LFG

```bash
cp env.local.example .env
```

## orbstack > docker desktop

[orbstack.dev](https://orbstack.dev/)

## trigger, postgres, clickhouse, minio

```bash
# start clickhouse, triggerdev, minio, postgres with exposed 5432
docker compose -f docker-compose-dev.yml up -d
```

## launch services

### open [local trigger](http://localhost:3030)

- login by email (magic link in `docker logs -f triggerdotdev -n 100`)
- create org, project, keys, update `.env` for 2keys1projectid

### open [minio](http://localhost:9001)

- login/pass in .env
- create bucket `docs`
- create access keys, update .env

### ```npm install```
### ```cd db && npm run migrate```
### ```cd web && npm run dev```
### ```cd actions && npm run dev```
### ```cd ws && npm run dev```
### ```cd upload && npm run dev```

### jobs
#### shit we can't control

- [https://dashboard.ngrok.com/get-started/setup](https://dashboard.ngrok.com/get-started/setup)
- from this page
  - install by setup
  - `ngrok config add-authtoken ...`

after that you can use jobs and trigger 👍

### ```cd jobs && npm run dev:node```
### ```cd jobs && npm run dev:trigger```

ok, aleria go
