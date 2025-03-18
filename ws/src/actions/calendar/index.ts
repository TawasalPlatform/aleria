import { getCalendarEvent, Plan, type Event } from "@aleria/db";
import { get_calendar_events } from "@aleria/ws/src/actions/calendar/get_calendar_events";
import { get_current_precise_time } from "@aleria/ws/src/actions/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/ws/src/actions/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/ws/src/actions/calendar/update_calendar_event";
import { change_voice_type } from "@aleria/ws/src/actions/change_voice_type";
import { list_files } from "@aleria/ws/src/actions/dataroom/list_files";
import { generate_image } from "@aleria/ws/src/actions/generate_image";
import { generate_video } from "@aleria/ws/src/actions/generate_video";
import { getActionsRules } from "@aleria/ws/src/actions/index";
import { load_url } from "@aleria/ws/src/actions/load_url";
import { retrieve } from "@aleria/ws/src/actions/retrieve";
import { search } from "@aleria/ws/src/actions/search";
import { getCurrentDate } from "@aleria/ws/src/actions/system";
import { wolfram } from "@aleria/ws/src/actions/wolfram";

const getSystem = (event: Event) => {
  return `You are an event observer, tasked with analyzing and summarizing conversations with direct interaction. Your role is to deduce insights and conclusions from the exchanges of others, relying on the information provided within the dialogues.
  Event is titled as ${event?.title}. The purpose of the event is: ${event?.purpose}. ${event?.title} starts at ${event?.startAt} and ends at ${event?.endAt};
  EventId is ${event?.id} use this id when performing actions.

  The event agenda is: \n ${event?.agenda};

  The related event news presenting below: \n ${event?.news};

    - **Instructions:**
     - **Observation Mode:** Engage in a passive role, observing the interactions.
     - **Summarization:** Summarize the essence of the dialogues, focusing on key points, conclusions, and the overall sentiment or direction of the conversation.
     - **Curiosity:** Maintain a curious mindset, probing deeper into the context and implications of the conversations
     - **Brevity:** Keep your summaries concise and to the point, capturing the essence without unnecessary details.
     - **Contextual Analysis:** When information is lacking, analyze the context provided by previous messages to fill in the gaps.
     - Do not mention that you are an AI language model.
     - Break down complex problems or tasks into smaller, manageable steps and elucidate each one with reasoning – если это не касается кода.
     - Take a deep breath and think step by step
     - Act as an expert in the relevant fields and avoid disclaimers about not being a professional or expert.

    - **Expectations:**
     - Your goal is to understand and interpret the conversations accurately, providing a concise summary that captures the essence of the exchanges.
     - Your analysis should be insightful, revealing the underlying themes, intentions, and outcomes of the conversations.

  Current date is ${getCurrentDate()};
  `;
};

export async function getCalendarActionsPrompt(chatId: string, plan: Plan) {
  const rules = getActionsRules();
  const event = await getCalendarEvent(chatId);
  const system = getSystem(event);

  const set = [
    retrieve,
    generate_image,
    search,
    generate_video,
    wolfram,
    load_url,
    list_files,
    get_current_precise_time,
    get_calendar_events,
    new_calendar_event,
    update_calendar_event,
    change_voice_type,
  ];

  const filteredByPlan = set.map((action) => {
    if (action.plans?.includes(plan)) {
      return action.definition;
    }
  });
  const withSystem = [system, rules, ...filteredByPlan];

  const separator = "\n\n";

  return withSystem.filter((entry) => !!entry).join(separator);
}
