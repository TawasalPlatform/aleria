import { db, userSettings } from "@aleria/db";
import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = {
  voice: string;
};
type Result = string;

const availableVoice = ["female-01", "male-01"];

export const change_voice_type = createAction<Params, Result>({
  name: "change_voice_type",
  prompt:
    "Change voice type of speaking, voice param must be one of female-01 | male-01",

  schema: {
    voice: "female-01 | male-01",
  },
  plans: ["enterprise", "ultimate"],

  action: async function (payload) {
    const { params, userId } = payload;
    const logger = ulogger({ id: userId });

    try {
      const { voice } = params;

      if (availableVoice.includes(voice)) {
        logger.debug("change voice to: ", { voice });
        await db.update(userSettings).set({ voiceType: voice });

        return {
          result: "voice changed successfully",
        };
      } else throw new Error("selected voice doesn't exist");
    } catch (error: any) {
      logger.debug("change voice error: ", { error });

      return {
        error: error?.message,
        instructions: "something went wrong while changing voice type",
      };
    }
  },
});
