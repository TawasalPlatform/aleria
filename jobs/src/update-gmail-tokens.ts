import { db, emailIntegrations } from "@aleria/db";
import { client } from "@aleria/jobs/src/trigger";
import { cronTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { google } from "googleapis";

export const updateGmailTokens = client.defineJob({
  id: "update-gmail-refresh-tokens",
  name: "Update Gmail Refresh Tokens",
  version: "0.0.3",
  trigger: cronTrigger({ cron: "0 0 * * *" }), //every day
  run: async (payload, io) => {
    const emailIntegration = await db
      .select()
      .from(emailIntegrations)
      .where(eq(emailIntegrations.service, "gmail"));

    for (const integration of emailIntegration) {
      await io.logger.debug("integration", integration);

      const oAuth2Client = new google.auth.OAuth2({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        redirectUri: process.env.GOOGLE_REDIRECT_URL,
      });

      oAuth2Client.setCredentials(JSON.parse(integration.token));

      try {
        const refreshResponse = await oAuth2Client.refreshAccessToken();
        const newCredentials = JSON.stringify({
          ...refreshResponse.credentials,
        });

        await db
          .update(emailIntegrations)
          .set({ token: newCredentials })
          .where(eq(emailIntegrations.id, integration.id));
      } catch (e) {
        await io.logger.error(`Failed to update gmail credentials: ${e}`);
      }
    }
  },
});
