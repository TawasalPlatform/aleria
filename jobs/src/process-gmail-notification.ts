import { db, emailIntegrations } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { eq } from "drizzle-orm";
import { google } from "googleapis";
import { saveGmailMessage } from "./save-gmail-message";

interface PubsubMessage {
  message: {
    data: string; // base64 encoded JSON
    messageId: string; // This is a Cloud Pub/Sub message id, unrelated to Gmail messages.
    publishTime: string;
  };
  subscription: string;
}

export const gmailNotifications = client.defineHttpEndpoint({
  id: "gmail-push-notifications",
  title: "gmail",
  source: "gmail.com",
  icon: "gmail",
  verify: async (payload) => {
    return {
      success: true,
    };
  },
});

export const processGmailNotification = client.defineJob({
  id: "http-gmail",
  name: "HTTP gmail",
  version: "1.0.0",
  enabled: true,
  trigger: gmailNotifications.onRequest(),
  run: async (request, io, ctx) => {
    const body: PubsubMessage = await request.json();

    await io.logger.debug(`message`, body);

    const { message } = body;

    let decodedJson = null;
    try {
      decodedJson = JSON.parse(Buffer.from(message.data, "base64").toString());
    } catch (e) {
      await io.logger.error(`Invalid JSON: ${e}`);
      return;
    }

    const { historyId, emailAddress } = decodedJson;

    if (!historyId) {
      await io.logger.error(`historyId is required`);
      return;
    }

    const [integration] = await db
      .select()
      .from(emailIntegrations)
      .where(eq(emailIntegrations.email, emailAddress))
      .limit(1);

    if (!integration) {
      await io.logger.error(`email integration not found`);
      return;
    }

    const oAuth2Client = new google.auth.OAuth2({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: process.env.GOOGLE_REDIRECT_URL,
    });

    oAuth2Client.setCredentials(JSON.parse(integration.token));

    const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

    try {
      const historyRes = await gmail.users.history.list({
        userId: "me",
        startHistoryId: historyId,
      });

      if (!historyRes.data.history) {
        await io.logger.error(`history not found`);
        return;
      }

      const messages = historyRes.data.history.flatMap(
        (history) => history.messages,
      );

      const messagesIdsWithPayload = messages
        .filter((msg) => msg != undefined)
        .map(({ id, threadId }) => ({
          userId: integration.userId,
          email: integration.email,
          token: integration.token,
          id: id!,
          threadId: threadId || null,
        }));

      await Promise.all(
        messagesIdsWithPayload.map(async (payload) => {
          await saveGmailMessage.invoke(payload);
        }),
      );
    } catch (e) {
      console.error(e);
      await io.logger.error(`Error processing messages: ${e}`);
      return;
    }

    return true;
  },
});
