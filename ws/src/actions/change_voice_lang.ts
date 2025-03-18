import { db, userSettings } from "@aleria/db";
import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = {
  lang: string;
};
type Result = string;

const availableLangs = ["default", "multilang"];

export const change_voice_lang = createAction<Params, Result>({
  name: "change_voice_lang",
  prompt:
    "Change lang of voice speaking, lang param must be one of default | multilang, default stands for english-only mode",

  schema: {
    lang: "default | multilang",
  },
  plans: ["enterprise", "ultimate"],

  action: async function (payload) {
    const { params, userId } = payload;
    const logger = ulogger({ id: userId });

    try {
      const { lang } = params;

      if (availableLangs.includes(lang)) {
        logger.debug("change voice lang to: ", { lang });
        await db.update(userSettings).set({ voiceLang: lang });

        return {
          result: "voice lang changed successfully",
        };
      } else throw new Error("selected voice lang doesn't exist");
    } catch (error: any) {
      logger.debug("change voice lang error: ", { error });

      return {
        error: error?.message,
        instructions: "something went wrong while changing voice lang",
      };
    }
  },
});
