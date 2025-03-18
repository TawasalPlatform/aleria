import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

import {
  addEventAttendee,
  addEventDoc,
  events,
  updateCalendarEvent,
} from "@aleria/db";

type NewsResult = {
  title: string;
  link: string;
  source: string;
  snippet: string;
  date: string;
  thumbnail: string;
};

type Params = typeof events.$inferInsert & {
  attendees: {
    name: string;
    bio: string;
    status: string;
  }[];
  news: NewsResult[];
  docIds: string[];
  eventId: string;
};

type Result = {
  message: string;
  updatedEventId: string;
};

export const update_calendar_event = createAction<Params, Result>({
  name: "update_calendar_event",
  prompt: `Update current event info in user calendar. You can update one or multiple fields. Do not duplicate info for update. Event id must be always provided`,

  schema: {
    title: "new name of event",
    purpose: "new agenda of event",
    startAt: "new start date of event",
    endAt: "new end date of event",
    news: [
      {
        title: "news title",
        link: "news link",
        source: "news source",
        snippet: "news snippet",
        date: "news date",
        thumbnail: "news thumbnail link",
      },
    ],
    attendees: [
      {
        name: "new attendee name",
        bio: "new attendee bio",
        status: "new attendee status",
      },
    ],
    agenda: "agenda items separated by /",
    docIds: ["document id for event"],
    eventId: "Event id",
  },
  plans: ["enterprise", "ultimate"],

  action: async function (payload) {
    const { params, userId } = payload;

    const logger = ulogger({ id: userId });
    const { attendees, docIds } = params;

    logger.debug("update event params: ", { params });

    try {
      if (attendees) {
        await Promise.all(
          attendees.map(async (attendee) => {
            await addEventAttendee(params.eventId, {
              ...attendee,
              status: attendee.status as "invited" | "accepted" | "declined",
            });
          }),
        );
      }

      if (docIds) {
        await Promise.all(
          docIds.map(async (id: string) => {
            await addEventDoc(id, params.eventId);
          }),
        );
      }

      await updateCalendarEvent(params.eventId, params);

      return {
        result: {
          message: "Event successfully updated",
          updatedEventId: params.eventId,
        },
      };
    } catch (error: any) {
      logger.error("error performing event_update request: ", { error });

      return {
        error: error?.message,
        instructions:
          "failed to update event. please verify the event ID and try again.",
      };
    }
  },
});
