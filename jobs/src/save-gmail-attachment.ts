import { ingestFile } from "@aleria/jobs/src/ingest-file";
import { client } from "@aleria/jobs/src/trigger";
import { uploadObjectBuffer } from "@aleria/upload/src/minio";
import { invokeTrigger } from "@trigger.dev/sdk";
import { google } from "googleapis";
import { nanoid } from "nanoid";
import { z } from "zod";

const retryWithBackoff = async (
  fn: Function,
  retries: number,
  delay: number,
) => {
  try {
    return await fn();
  } catch (error: any) {
    if (error.code === 429 && retries > 0) {
      const retryDelay = delay * 2; // Exponential backoff
      console.log(
        `Retrying after ${retryDelay / 1000} seconds due to 429 error...`,
      );
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
      return retryWithBackoff(fn, retries - 1, retryDelay);
    }
    throw error;
  }
};

export const saveGmailAttachment = client.defineJob({
  id: "save-gmail-attach",
  name: "save attach from gmail",
  version: "0.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      messageId: z.string(),
      partId: z.string(),
      fileName: z.string(),
      email: z.string(),
      userId: z.string(),
      token: z.string(),
      parentDocId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { messageId, partId, fileName, userId, email, token, parentDocId } =
      payload;

    const oAuth2Client = new google.auth.OAuth2({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: process.env.GOOGLE_REDIRECT_URL,
    });

    oAuth2Client.setCredentials(JSON.parse(token));
    const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

    // Retry Gmail attachment retrieval with backoff in case of a 429 error
    const attachmentRes = await retryWithBackoff(
      async () => {
        return await gmail.users.messages.attachments.get({
          userId: "me",
          messageId: messageId,
          id: partId,
        });
      },
      3,
      5000,
    );

    if (!attachmentRes?.data) {
      throw Error("no attaches in this email");
    }

    const generatedFileName = `${nanoid(12)}_${fileName}`;

    const filePath = `${email}/attachments/${generatedFileName}`;

    const { etag, versionId } = await io.runTask(
      `save attachment to minio ${filePath}`,
      async () => {
        const attachmentData = attachmentRes.data;
        const buffer = Buffer.from(attachmentData.data!, "base64");

        return await uploadObjectBuffer({
          bucket: "docs",
          buffer: buffer,
          filePath: filePath,
        });
      },
      {
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    await ingestFile.invokeAndWaitForCompletion(`ingest file ${fileName}`, {
      userId,
      chatId: null,
      name: fileName,
      filePath: filePath,
      etag,
      versionId,
      kind: "file",
      parentDocId,
    });
  },
});
