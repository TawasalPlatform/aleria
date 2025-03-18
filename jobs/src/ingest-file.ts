import {
  chats,
  db,
  docs,
  getUserById,
  getUserPlan,
  userSettings,
} from "@aleria/db";
import { parseableExtensions, report } from "@aleria/db/lib";
import { sendEvent } from "@aleria/db/send-ws-event";
import { createDocsEmbeddings } from "@aleria/jobs/src/create-docs-embeddings";
import { parseFile } from "@aleria/jobs/src/parse-file-by-ext";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { count, eq, sql } from "drizzle-orm";
import { chunk } from "lodash";
import { nanoid } from "nanoid";
import path from "path";
import z from "zod";
import { bytesToMb } from "./lib/utils";

export const ingestFile = client.defineJob({
  id: "ingest-file",
  name: "ingest file",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      chatId: z.string().nullable(),
      name: z.string(),
      filePath: z.string(),
      etag: z.string(),
      versionId: z.string().nullable(),
      kind: z.string(),
      parentDocId: z.string().nullable().optional(),
      size: z.number().optional(),
    }),
  }),
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const { userId, name } = run.invocation.payload;
    const error = run.error.message;

    const user = await getUserById(userId);
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await report(
      `❓ file ${name} of user ${user?.email} ingest failed \n error: \`${error}\`\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io, ctx) => {
    const {
      userId,
      chatId,
      name,
      filePath,
      etag,
      versionId,
      kind,
      parentDocId,
      size,
    } = payload;

    const ext = path.parse(payload.filePath).ext.toLowerCase();
    await io.logger.debug("payload & ext", { payload, ext });

    let basePath = await io.runTask(
      "get basePath by chatId " + chatId,
      async () => {
        if (chatId) {
          const doc = await db.query.docs.findFirst({
            where: eq(docs.id, chatId),
          });

          if (doc) return doc.filePath + "/";

          return `${userId}/`;
        }

        return `${userId}/`;
      },
    );

    await io.runTask(`create all nested folders and chats`, async () => {
      const segments = filePath.split("/").slice(0, -1);

      await io.logger.info("segments", { filePath, segments });

      for (const segment of segments) {
        basePath += segment;

        await io.runTask(
          `insert in db ${name} folder ${basePath}`,
          async () => {
            const result = await db
              .insert(docs)
              .values({
                id: nanoid(8),
                filePath: basePath,
                kind: "folder",
                versionId,
                etag,
                name: segment,
                userId,
                link: basePath,
              })
              .onConflictDoNothing()
              .returning({ id: docs.id, name: docs.name });

            if (result[0]?.id && result[0]?.name) {
              const { id: folderId, name: folderName } = result[0];

              await db.insert(chats).values({
                id: folderId,
                name: folderName,
                kind: "dataroom",
                userId,
              });
            }

            return result;
          },
        );

        basePath += "/";
      }
    });

    const [result] = await io.runTask(`insert in db ${name}`, async () => {
      let path = basePath + name;

      const [{ docCount }] = await db
        .select({ docCount: count() })
        .from(docs)
        .where(eq(docs.filePath, path));

      if (docCount > 0) {
        path += nanoid(6);
      }

      return await db
        .insert(docs)
        .values({
          id: nanoid(),
          filePath: path,
          kind: kind as any,
          versionId,
          etag,
          size: bytesToMb(size),
          name,
          userId,
          link: filePath,
          parentDocId: parentDocId || null,
        })
        .onConflictDoNothing()
        .returning();
    });

    if (!result) {
      throw Error("already uploaded " + filePath);
    }

    const { id } = result;

    if (kind === "file") {
      await io.runTask(
        `set runId to ${name}`,
        async () =>
          await db
            .update(docs)
            .set({ runId: ctx.run.id })
            .where(eq(docs.id, id))
            .returning({ runId: docs.runId }),
      );
    }

    if (ext === ".docx" || ext === ".doc") {
      await io.runTask(
        `create docx chat for ${name}`,
        async () =>
          await db.insert(chats).values({
            id: result.id,
            name,
            kind: "docx",
            userId,
          }),
      );
    }

    if (!parseableExtensions.includes(ext)) {
      throw Error("we can process only " + parseableExtensions.join(", "));
    }

    //update user's limits
    const plan = await getUserPlan(userId);
    if (size && plan) {
      await io.runTask(`update user's limits ${id}`, async () => {
        await db
          .update(userSettings)
          .set({
            storageUsed: sql`${userSettings.storageUsed} + ${bytesToMb(size)}`,
          })
          .where(eq(userSettings.userId, userId));
      });
    }

    await io.runTask(
      `send event about upload finished, starting ingesting`,
      async () => {
        await sendEvent({
          event: "dataroom_uploaded",
          payload: {
            fileName: name,
            files: [id],
            userId,
          },
        });

        if (chatId) {
          await sendEvent(
            {
              event: "dataroom_uploaded",
              payload: {
                fileName: name,
                chatId,
                userId,
                files: [id],
              },
            },
            "chat",
          );
        }
      },
    );

    const parentId = id;

    if (parseableExtensions.includes(ext)) {
      const run = await parseFile.invokeAndWaitForCompletion(
        `parsing ${name}`,
        { filePath, fileName: name, id, ext },
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }

      const pages = run.output;

      await io.logger.debug("pages: ", pages);

      const mappedPages = await io.runTask(
        `map pages of ${name} for db`,
        async () =>
          Object.values(
            pages as Record<string, { pageContent: string }>, // bad ts
          )
            .filter((val) => !!val)
            .map((page, i) => ({
              id: nanoid(8),
              name: `${i + 1} page of ${name}`,
              rawData: JSON.stringify(page),
              kind: "chunk" as "chunk",
              parentDocId: parentId,
              userId,
              filePath: `${result?.filePath}/${i + 1} page of ${name}`,
              link: filePath,
            })),
      );

      const pagesFromDb = await io.runTask(
        `insert in db pages of ${name}`,
        async () => {
          const inserted = await db.insert(docs).values(mappedPages).returning({
            id: docs.id,
            content: docs.rawData!,
          });

          if (ext === ".docx" || ext === ".doc") {
            // put all rawData to doc for edit
            const content = inserted.map((chunk) => chunk.content).join("");
            await db
              .update(docs)
              .set({ rawData: content })
              .where(eq(docs.id, result.id));
          }

          return await Promise.all(inserted);
        },
      );

      const embeddingBatch = chunk(
        pagesFromDb.map((doc) => ({
          id: doc.id,
          content: doc.content ?? "",
        })),
        100,
      ).map((batch) => ({
        payload: batch,
      }));

      const triggerBatch = chunk(embeddingBatch, 25); // triggerdev's limitations

      await Promise.all(
        triggerBatch.map(async (batch, index) => {
          await createDocsEmbeddings.batchInvokeAndWaitForCompletion(
            `batch #${index} of file ${name} create embedding`,
            batch,
          );
        }),
      );
    }
  },
});
