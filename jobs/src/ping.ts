import { client } from "@aleria/jobs/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { z } from "zod";

export const ping = client.defineJob({
  id: "ping",
  name: "ping",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      message: z.string().nullable(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("ping called", { payload });

    const result = await io.runTask("", async () => {
      io.logger.debug("returning pong");
      return "pong";
    });

    await io.logger.debug("pong received");

    return result;
  },
});
