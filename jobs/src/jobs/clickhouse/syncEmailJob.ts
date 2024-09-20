import { db, docs, users } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { eq } from "drizzle-orm";
import { sendEvent } from "../../lib/event";
import { syncConnection } from "./sync";

const ch = client.defineHttpEndpoint({
  id: "clickhouse-refresh-webhook",
  source: "clickhouse",
  icon: "database",
  respondWith: {
    filter: {
      method: ["POST"],
      body: {
        email: [{ $exists: true, $includes: "@" }],
      },
    },
    handler: async (req) => {
      return new Response("OK", {
        status: 200,
      });
    },
  },
  verify: async () => {
    return { success: true };
  },
});

export const clickhouseInsertWebhook = client.defineJob({
  id: "clickhouse-refresh-webhook",
  name: "refresh all tables under user email",
  version: "0.0.11",
  trigger: ch.onRequest(),
  run: async (request, io) => {
    const payload = await request.json();

    await io.logger.debug("payload", payload);

    const user = await io.runTask(
      `get all connections of ${payload.email}`,
      () =>
        db.query.users.findFirst({
          where: eq(users.email, payload.email),
          with: {
            docs: {
              where: eq(docs.kind, "sqlconnection"),
            },
          },
        }),
    );

    if (!user) {
      throw new Error(`user with email ${payload.email} was not found`);
    }

    await Promise.all(
      user.docs.map(async (connectionDoc) => {
        await syncConnection(io, connectionDoc);
      }),
    );
    await sendEvent(
      { event: "revalidate", payload: "/dataroom", userId: user.id },
      "user",
    );
  },
});
