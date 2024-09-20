import { db, docs } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { sendEvent } from "../../lib/event";
import { syncConnection } from "./sync";

export const clickhouseRefreshConnection = client.defineJob({
  id: "clickhouse-refresh-connection",
  name: "refresh all tables on specificed database connection",
  version: "0.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      docId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const connectionDoc = await db.query.docs.findFirst({
      where: eq(docs.id, payload.docId),
    });

    if (!connectionDoc) {
      io.logger.error(`Connection ${payload.docId} not found`);
      return;
    }

    await syncConnection(io, connectionDoc);

    await sendEvent(
      {
        event: "revalidate",
        payload: "/dataroom",
        userId: connectionDoc.userId,
      },
      "user",
    );
  },
});
