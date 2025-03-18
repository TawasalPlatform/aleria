import { createCalendarEvent, Event } from "@aleria/db";
import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = Event;
type Result = Event;

export const new_calendar_event = createAction<Params, Result>({
  name: "new_calendar_event",
  prompt: `new event in calendar. at first you SEPARATELY get current time and only after answer from action you make second call with creating event`,

  schema: {
    title: "name of event",
    purpose: "purpose of event",
    startAt: "2024-07-11T14:00:00.000Z",
    endAt: "2024-07-11T16:00:00.000Z",
  },
  plans: ["enterprise", "ultimate"],

  action: async function (
    payload,
  ): Promise<
    | { result: Result; instructions?: string }
    | { error: string; instructions: string }
  > {
    const { params, userId } = payload;
    const logger = ulogger({ id: userId });
    logger.debug("create event params: ", { params });

    try {
      const event = await createCalendarEvent(userId, params);

      if (!event) {
        return {
          error: "Event creation failed",
          instructions:
            "Please try creating the event again with valid parameters",
        };
      }

      return { result: event };
    } catch (error: any) {
      logger.error("error performing create_calendar request: ", { error });

      return {
        error: error?.message,
        instructions:
          "try to fix by yourself or ask user if you need input from here",
      };
    }
  },
});
