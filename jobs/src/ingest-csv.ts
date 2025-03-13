import { db, docs, getUserById, nanoid, report } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { count, eq } from "drizzle-orm";
import path from "path";
import z from "zod";
import { sendPushToUser } from "./push";

async function getBasePathByChatId(
  chatId: string | undefined | null,
  userId: string,
) {
  if (chatId) {
    const doc = await db.query.docs.findFirst({
      where: eq(docs.id, chatId),
    });

    if (doc) {
      if (doc.kind === "folder") return doc.filePath + "/";

      return path.dirname(doc.filePath) + "/";
    }

    return `${userId}/`;
  }

  return `${userId}/`;
}

export const ingestCsv = client.defineJob({
  id: "ingest-csv-file",
  name: "ingest csv",
  version: "1.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      chatId: z.string().nullish(),
      filePath: z.string(),
      name: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const { userId, name } = run.invocation.payload;
    const error = run.error.message;

    const user = await getUserById(userId);
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `❓ csv ${name} of user ${user?.email} ingest failed \n error: \`${error}\`\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io) => {
    const { userId, name, chatId, filePath } = payload;

    const basePath = await io.runTask(
      "get basePath by chatId " + chatId,
      async () => await getBasePathByChatId(chatId, userId),
    );

    const [{ id: docId }] = await io.runTask("insert into docs", async () => {
      let path = basePath + name;

      const [{ docCount }] = await db
        .select({ docCount: count() })
        .from(docs)
        .where(eq(docs.filePath, path));

      if (docCount > 0) {
        path += nanoid(6);
      }

      const res = await db
        .insert(docs)
        .values({
          id: nanoid(),
          name,
          filePath: path,
          link: filePath,
          kind: "csv" as const,
          userId,
        })
        .returning();

      return res;
    });

    await io.runTask(`send event`, async () => {
      await sendEvent({
        event: "csv_uploaded",
        userId,
        payload: { userId, fileName: name, docId, chatId },
      });
    });

    await sendPushToUser.invokeAndWaitForCompletion("send push", {
      userId,
      message: `file ${name} has been uploaded. transform to table?`,
    });
  },
});
