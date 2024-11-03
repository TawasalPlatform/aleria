import { db, emailIntegrations } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { SuccessfulRunNotification } from "@trigger.dev/core";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { google } from "googleapis";
import { chunk } from "lodash";
import { z } from "zod";
import { createMessagesEmbeddings } from "./create-messages-embeddings";
import { gmailSaveThread } from "./gmail-save-thread";

const maxResults = 10;

interface ThreadMessage {
  id: string;
  userId: string | null;
  timestamp: string;
  role: string;
  content: string | null;
  archived: boolean;
  model: string | null;
  chatId: string | null;
  teamId: string | null;
  forwardedFromChatId: string | null;
}

export const downloadMessagesFromGmail = client.defineJob({
  id: "gmail-download-messages",
  name: "download messages from gmail by integration id",
  version: "0.0.4",
  trigger: invokeTrigger({
    schema: z.object({
      id: z.string(),
      pageToken: z.string().nullish(),
    }),
  }),
  run: async (payload, io) => {
    const { pageToken } = payload;
    await io.logger.debug("payload", payload);

    const oAuth2Client = new google.auth.OAuth2({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: process.env.GOOGLE_REDIRECT_URL,
    });

    const [{ token, userId, email }] = await db
      .select()
      .from(emailIntegrations)
      .where(eq(emailIntegrations.id, payload.id));

    if (!token) {
      throw new Error("no integration found");
    }

    // auth
    oAuth2Client.setCredentials(JSON.parse(token));
    const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

    await io.runTask("get me", async () => {
      const response = await gmail.users.getProfile({
        userId: "me",
      });
      return JSON.stringify(response);
    });

    await io.runTask("subscribe to watcher", async () => {
      const response = await gmail.users.watch({
        userId: "me",
        requestBody: {
          labelIds: ["INBOX"],
          topicName: process.env.GOOGLE_TOPIC_NAME,
        },
      });
      return JSON.stringify(response);
    });

    const threadsAsPayload = await io.runTask(`get all threads`, async () => {
      const params = {
        userId: "me",
        maxResults,
      };

      const {
        data: { threads = [], nextPageToken },
      } = await gmail.users.threads.list(
        pageToken ? { ...params, pageToken } : params,
      );

      return threads.map(({ id }) => ({
        payload: {
          userId,
          token: token,
          email,
          id: id!,
        },
        timeoutInSeconds: 5 * 60,
        idempotencyKey: id,
      }));
    });

    const batches = chunk(threadsAsPayload, 25); // triggerdev's limitations

    const resolved = await Promise.all(
      batches.map(
        async (batch, index) =>
          await gmailSaveThread.batchInvokeAndWaitForCompletion(
            `batch #${index} of ${pageToken} save threads`,
            batch,
          ),
      ),
    );

    await io.logger.debug("resolved", resolved);

    if (resolved.length > 0) {
      const allPayloads = resolved
        .flat()
        .filter(
          (run): run is SuccessfulRunNotification<ThreadMessage[]> =>
            run.status === "SUCCESS" &&
            Array.isArray(run.output) &&
            run.output.length > 0,
        )
        .flatMap((run) =>
          run.output.map((output: ThreadMessage) => ({
            id: output.id,
            content: output.content ?? "",
          })),
        );

      const embeddingBatch = chunk(allPayloads, 25).map((batch) => ({
        payload: batch,
      }));

      const triggerBatch = chunk(embeddingBatch, 25);

      const resolvedEmbeddings = await Promise.all(
        triggerBatch.map(async (batch, index) => {
          return await createMessagesEmbeddings.batchInvokeAndWaitForCompletion(
            `batch #${index} create embedding`,
            batch,
          );
        }),
      );

      await io.logger.debug(
        "embeddings for gmail messages",
        resolvedEmbeddings,
      );
    }
  },
});
