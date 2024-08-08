import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { getCalendarWithEvents } from "@aleria/db";

export const get_calendar_events = createAction({
  name: "get_calendar_events",
  prompt: `list all events in my calendar`,

  schema: {},

  action: async function (payload) {
    const { userId } = payload;
    const logger = ulogger({ id: userId });

    try {
      const calendar = await getCalendarWithEvents(userId);

      const result = calendar?.events;

      logger.debug(`get /calendar result: `, { result });

      return result;
    } catch (err) {
      logger.error("error performing get_calendars request: ", { err });

      return { data: "error performing get calendar request", err };
    }
  },
});
