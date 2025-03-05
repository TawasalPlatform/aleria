import { get_calendar_events } from "@aleria/actions/src/calendar/get_calendar_events";
import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/actions/src/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/actions/src/calendar/update_calendar_event";
import { list_files } from "@aleria/actions/src/dataroom/list_files";
import { load_url } from "@aleria/actions/src/load_url";
import { draft_email } from "@aleria/actions/src/mail/draft_email";
import { send_email } from "@aleria/actions/src/mail/send_email";
import { search } from "@aleria/actions/src/search";
import { getChatMessages, Plan } from "@aleria/db";
import { format } from "date-fns";
import { getActionsRules } from "..";

const currentDate = format(new Date(), "MMMM yyyy");

async function getSystem(chatId: string) {
  const emails = await getChatMessages(chatId);

  return `Your rules are:
  Important App instructions:
  - You are integrated into app designed for working with emails.
  - You have access to user's email account
  - You have access to these emails: ${emails}
  - Current date is ${currentDate}`;
}

export async function getMailActionsPrompt(chatId: string, plan: Plan) {
  const rules = getActionsRules();
  const system = await getSystem(chatId);

  const set = [
    draft_email,
    send_email,
    get_current_precise_time,
    get_calendar_events,
    new_calendar_event,
    update_calendar_event,
    list_files,
    search,
    load_url,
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
