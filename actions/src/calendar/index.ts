import { get_calendar_events } from "@aleria/actions/src/calendar/get_calendar_events";
import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/actions/src/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/actions/src/calendar/update_calendar_event";
import { change_voice_lang } from "@aleria/actions/src/change_voice_lang";
import { change_voice_type } from "@aleria/actions/src/change_voice_type";
import { list_files } from "@aleria/actions/src/dataroom/list_files";
import { generate_image } from "@aleria/actions/src/generate_image";
import { generate_video } from "@aleria/actions/src/generate_video";
import { getActionsRules } from "@aleria/actions/src/index";
import { load_url } from "@aleria/actions/src/load_url";
import { retrieve } from "@aleria/actions/src/retrieve";
import { search } from "@aleria/actions/src/search";
import { getCurrentDate } from "@aleria/actions/src/system";
import { wolfram } from "@aleria/actions/src/wolfram";
import { getCalendarEvent, type Event } from "@aleria/db";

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

export async function getCalendarActionsPrompt(chatId: string) {
  const rules = getActionsRules();
  const event = await getCalendarEvent(chatId);
  const system = getSystem(event);

  const set = [
    system,
    rules,
    retrieve.definition,
    generate_image.definition,
    search.definition,
    generate_video.definition,
    wolfram.definition,
    load_url.definition,
    list_files.definition,
    get_current_precise_time.definition,
    get_calendar_events.definition,
    new_calendar_event.definition,
    update_calendar_event.definition,
    change_voice_type.definition,
    change_voice_lang.definition,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
