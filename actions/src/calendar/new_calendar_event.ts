import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { createCalendarEvent, Event, events } from "@aleria/db";

type Params = typeof events.$inferInsert;
type Result = Event;

export const new_calendar_event = createAction<Params, Result>({
  name: "new_calendar_event",
  prompt: `new event in calendar`,

  schema: {
    title: "name of event",
    purpose: "agenda of event",
    startAt: "2024-07-11T14:00:00.000Z",
    endAt: "2024-07-11T16:00:00.000Z",
  },

  action: async function (payload) {
    const { params, userId } = payload;

    const logger = ulogger({ id: userId });

    logger.debug("create event params: ", { params });

    try {
      return await createCalendarEvent(userId, params);
    } catch (err) {
      logger.error("error performing create_calendar request: ", { err });

      return {
        data: { error: "error performing update_event request" },
        err,
      };
    }
  },
});
