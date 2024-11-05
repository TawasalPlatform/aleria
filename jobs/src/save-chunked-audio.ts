import { client } from "@aleria/jobs/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { z } from "zod";

export const saveChunkedAudio = client.defineJob({
  id: "save-chunked-audio",
  name: "save-chunked-audio",
  version: "1.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      message: z.string().nullable(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", { payload });

    const result = await io.runTask("", async () => {
      return "pong";
    });

    return result;
  },
});
