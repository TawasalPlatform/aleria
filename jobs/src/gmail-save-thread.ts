import { chats, db, Message, messages } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { format } from "date-fns";
import { type gmail_v1, google } from "googleapis";
import { z } from "zod";

function getHeaderValue(
  name: string,
  message: gmail_v1.Schema$Message,
): string {
  const header = message.payload?.headers?.find(
    (header) => header?.name?.toLowerCase() === name,
  );

  return header?.value || "";
}

function getBody(message: gmail_v1.Schema$Message) {
  const body = message.payload?.body?.data;

  if (body && body.length > 0) {
    return Buffer.from(body, "base64").toString("utf8");
  }

  const textPlainPart = message.payload?.parts?.find(
    (part) => part.mimeType === "text/plain",
  );

  if (textPlainPart?.body?.data) {
    return Buffer.from(textPlainPart?.body?.data, "base64").toString("utf8");
  }
}

export const gmailSaveThread = client.defineJob({
  id: "gmail-save-thread",
  name: "gmail save thread",
  version: "0.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      id: z.string(),
      userId: z.string(),
      token: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { id, userId, token } = payload;

    const oAuth2Client = new google.auth.OAuth2({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: process.env.GOOGLE_REDIRECT_URL,
    });

    oAuth2Client.setCredentials(JSON.parse(token));
    const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

    const response = await io.runTask(
      "load thread from gmail",
      async () => {
        const res = await gmail.users.threads.get({ userId: "me", id });
        return JSON.stringify(res);
      },
      {
        retry: {
          limit: 10,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    const gmailThread = JSON.parse(response).data as gmail_v1.Schema$Thread;

    const firstMessage = gmailThread.messages![0];
    const lastMessage = gmailThread.messages![gmailThread.messages!.length - 1];

    const createdAt = new Date(
      Number(firstMessage.internalDate!),
    ).toISOString();
    const updatedAt = new Date(Number(lastMessage.internalDate!)).toISOString();

    const [chat] = await io.runTask(
      `create chat for threadId ${gmailThread.id}`,
      async () =>
        await db
          .insert(chats)
          .values({
            id: gmailThread.id!,
            name: getHeaderValue("subject", firstMessage),
            kind: "mail",
            userId,
            createdAt,
            updatedAt,
          })
          .onConflictDoUpdate({
            target: chats.id,
            set: { updatedAt },
          })
          .returning(),
      {
        retry: {
          limit: 10,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    const messagesForDb = (await io.runTask(
      "transform messages for db",
      async () => {
        return gmailThread?.messages?.map(
          (gmailMessage) => {
            const createdAt = format(
              new Date(getHeaderValue("date", gmailMessage) || Date.now()),
              "yyyy-MM-dd HH:mm:ss.SSS xx",
            );

            return {
              timestamp: createdAt,
              role: "email",
              content: JSON.stringify({
                id: gmailMessage.id || "",
                to: getHeaderValue("to", gmailMessage),
                from: getHeaderValue("from", gmailMessage),
                subject: getHeaderValue("subject", gmailMessage),
                snippet: (gmailMessage.snippet || "").trim(),
                body: getBody(gmailMessage),
                createdAt,
              }),
              chatId: chat.id,
              userId,
            };
          },
          {
            retry: {
              limit: 10,
              minTimeoutInMs: 1 * 60 * 1000,
              maxTimeoutInMs: 5 * 60 * 1000,
            },
          },
        );
      },
    )) as Message[];

    return await io.runTask(
      "save messages to db",
      async () => await db.insert(messages).values(messagesForDb).returning(),
      {
        retry: {
          limit: 10,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    // await io.runTask(
    //   "subscribe to watcher",
    //   async () =>
    //     await gmail.users.watch({
    //       userId: "me",
    //       requestBody: {
    //         labelIds: ["INBOX"],
    //         topicName: process.env.GOOGLE_TOPIC_NAME,
    //       },
    //     }),
    // );

    // if (message.payload?.parts) {
    //   const partsWithPayload = message.payload.parts.reduce<
    //     {
    //       payload: {
    //         messageId: string;
    //         partId: string;
    //         fileName: string;
    //         userId: string;
    //         email: string;
    //         token: string;
    //         parentDocId: string;
    //       };
    //     }[]
    //   >((acc, part) => {
    //     if (!part.body?.attachmentId) return acc;

    //     return [
    //       ...acc,
    //       {
    //         payload: {
    //           messageId: message.id!,
    //           partId: part.body.attachmentId,
    //           fileName: part.filename || "",
    //           userId,
    //           email,
    //           token: token,
    //           parentDocId: doc.id,
    //         },
    //       },
    //     ];
    //   }, []);

    //   const batches = chunk(partsWithPayload, 25); // triggerdev's limitations

    //   await Promise.all(
    //     batches.map(async (batch, index) => {
    //       await saveGmailAttachment.batchInvokeAndWaitForCompletion(
    //         `batch #${index} process attachments`,
    //         batch,
    //       );
    //     }),
    //   );
    // }
  },
});
