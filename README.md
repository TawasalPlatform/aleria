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

### `npm install`

### `cd db && npm run migrate`

### `cd web && npm run dev`

### `cd actions && npm run dev`

### `cd ws && npm run dev`

### `cd upload && npm run dev`

### jobs

#### shit we can't control

- [https://dashboard.ngrok.com/get-started/setup](https://dashboard.ngrok.com/get-started/setup)

- from this page
  - install by setup
  - `ngrok config add-authtoken ...`

after that you can use jobs and trigger 👍

### `cd jobs && npm run dev:node`

### `cd jobs && npm run dev:trigger`

ok, aleria go

# Gmail API Push Notification Integration

This guide walks you through setting up a Gmail API push notification integration. Follow each step carefully to ensure that your Gmail push notifications work correctly.

## API Reference

- [Gmail Push Notification Guide](https://developers.google.com/gmail/api/guides/push)
- [Verification Response Guide](https://cloud.google.com/pubsub/docs/authenticate-push-subscriptions)

## Steps

### 1. Create Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/projectcreate).
2. Create a new project.

### 2. Enable Gmail API

- Enable the Gmail API by visiting [Gmail API Library](https://console.cloud.google.com/apis/library/gmail.googleapis.com).

### 3. Create a Gmail Service Account

- Set up a service account in your project: [Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts).

### 4. Create a Pub/Sub Topic

1. Go to [Cloud Pub/Sub Topic List](https://console.cloud.google.com/cloudpubsub/topicList).
2. Create a new topic and note down its name for future steps.

### 5. Create a Pub/Sub Subscription

1. In the topic you created, set up a **Subscription** with your trigger endpoint.
2. Set **Delivery Type** to `Push`.
3. **Enable Authentication** and add your Gmail service account email if additional access grant is required.

### 6. Add Publish Privileges to the Topic

1. Go to your topic and click on the three dots (`...`) for more actions.
2. Select **View Permissions**.
3. Click **Add Principal**.
   - **New Principals**: `gmail-api-push@system.gserviceaccount.com`
   - **Role**: `Pub/Sub Publisher`

### 7. Create an OAuth Client in Google Cloud Console

1. Go to [OAuth Credentials](https://console.cloud.google.com/apis/credentials).
2. Set **Application Type** to `Web Application`.
