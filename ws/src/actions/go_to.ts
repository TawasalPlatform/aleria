import { sendEvent } from "@aleria/db/send-ws-event";
import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = {
  userId: string;
  address: string;
};

type Result = string;

export const go_to = createAction<Params, Result>({
  name: "go_to",
  prompt:
    "use this function when you want to change user ui page. IMPORTANT: dont say you will do it, just straight use this action.",

  schema: {
    address: "workflows | dataroom | notes | calendar",
  },

  action: async function (payload) {
    const { params, userId } = payload;
    const logger = ulogger({ id: userId });

    logger.debug(`go_to payload:`, { payload });

    try {
      await sendEvent({
        event: "go_to",
        payload: {
          address: params.address,
          userId,
        },
        userId,
      });

      return {
        result: "went to " + params.address,
      };
    } catch (error: any) {
      logger.debug("go_to error: ", { error });

      return {
        error: error?.message,
        instructions: "something went wrong while changing page",
      };
    }
  },
});
