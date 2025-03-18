import { Event, getCalendarWithEvents } from "@aleria/db";
import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = {};

type Result = Event[];

export const get_calendar_events = createAction<Params, Result>({
  name: "get_calendar_events",
  prompt: `list all events in my calendar`,

  schema: {},
  plans: ["enterprise", "ultimate"],

  action: async function (payload) {
    const { userId } = payload;
    const logger = ulogger({ id: userId });

    try {
      const calendar = await getCalendarWithEvents(userId);
      const events = calendar?.events;

      logger.debug(`get /calendar events: `, { events });

      return {
        result: events,
        instructions: "provide an overview of the calendar events",
      };
    } catch (err: any) {
      logger.error("error performing get_calendars request: ", { err });

      return { error: JSON.stringify(err?.message), instructions: "" };
    }
  },
});
