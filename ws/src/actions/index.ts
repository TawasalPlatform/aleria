import { Plan } from "@aleria/db";
import { get_calendar_events } from "@aleria/ws/src/actions/calendar/get_calendar_events";
import { get_current_precise_time } from "@aleria/ws/src/actions/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/ws/src/actions/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/ws/src/actions/calendar/update_calendar_event";
import { change_voice_type } from "@aleria/ws/src/actions/change_voice_type";
import { list_files } from "@aleria/ws/src/actions/dataroom/list_files";
import { update } from "@aleria/ws/src/actions/docx/update";
import { generate_area_chart } from "@aleria/ws/src/actions/generate_area_chart";
import { generate_bar_chart } from "@aleria/ws/src/actions/generate_bar_chart";
import { generate_bubble_chart } from "@aleria/ws/src/actions/generate_bubble_chart";
import { generate_image } from "@aleria/ws/src/actions/generate_image";
import { generate_line_chart } from "@aleria/ws/src/actions/generate_line_chart";
import { generate_pie_chart } from "@aleria/ws/src/actions/generate_pie_chart";
import { generate_radarArea_chart } from "@aleria/ws/src/actions/generate_radarArea_chart";
import { generate_sankey_chart } from "@aleria/ws/src/actions/generate_sankey_chart";
import { generate_scatter_chart } from "@aleria/ws/src/actions/generate_scatter_chart";
import { generate_waterfall_chart } from "@aleria/ws/src/actions/generate_waterfall_chart";
import { load_url } from "@aleria/ws/src/actions/load_url";
import { draft_email } from "@aleria/ws/src/actions/mail/draft_email";
import { get_emails } from "@aleria/ws/src/actions/mail/get_emails";
import { send_email } from "@aleria/ws/src/actions/mail/send_email";
import { retrieve } from "@aleria/ws/src/actions/retrieve";
import { retrieve_by_pages } from "@aleria/ws/src/actions/retrieve_by_pages";
import { search } from "@aleria/ws/src/actions/search";
import { sql_query } from "@aleria/ws/src/actions/sql_query";
import { start_recording } from "@aleria/ws/src/actions/start_recording";
import { retrieve_answer_from_dataset } from "@aleria/ws/src/actions/th/retrieve_answer_from_dataset";
import { vision } from "@aleria/ws/src/actions/vision";
import { wolfram } from "@aleria/ws/src/actions/wolfram";
import { create_workflow } from "@aleria/ws/src/actions/workflows/create_workflow";
import { workflow_completed } from "@aleria/ws/src/actions/workflows/workflow_completed";
import { go_to } from "./go_to";

const actions = {
  wolfram,
  start_recording,
  search,
  retrieve,
  retrieve_by_pages,
  load_url,
  sql_query,
  get_current_precise_time,
  get_calendar_events,
  new_calendar_event,
  update_calendar_event,
  list_files,
  generate_image,
  draft_email,
  workflow_completed,
  generate_pie_chart,
  generate_line_chart,
  generate_bar_chart,
  generate_area_chart,
  generate_bubble_chart,
  generate_radarArea_chart,
  generate_sankey_chart,
  generate_scatter_chart,
  generate_waterfall_chart,
  change_voice_type,
  get_emails,
  send_email,
  vision,
  create_workflow,
  retrieve_answer_from_dataset,
  go_to,
  update,
} as const;

export type Action = keyof typeof actions;

export const getActionsRules = () => {
  return `Only generate function calls relevant to latest user question.

  - If there is no need for function calls, just reply normally.
  - You can only use up to 5 function calls.
  - If you reply with function calls, only use template.
  - Function calls should be strictly in this format with valid JSON inside:

  <functioncall> {"name": "function_name1", "params": { "param_1": "value_1", "param_2": "value_2", ...}} </functioncall>
  <functioncall> {"name": "function_name2", "params": { "param_1": "value_1", "param_2": "value_2", ...}} </functioncall>
  ..

  Your response is:`;
};

export async function getActionsSystemPrompt(plan: Plan) {
  const rules = getActionsRules();

  const set = [
    generate_image,
    search,
    wolfram,
    draft_email,
    // todo: release mail
    // get_emails,
    retrieve,
    retrieve_by_pages,
    load_url,
    list_files,
    change_voice_type,
    get_current_precise_time,
    get_calendar_events,
    new_calendar_event,
    update_calendar_event,
    vision,
    create_workflow,
    go_to,
  ];

  const filteredByPlan = set.map((action) => {
    if (action.plans?.includes(plan)) {
      return action.definition;
    }
  });
  const withSystem = [rules, ...filteredByPlan];

  const separator = "\n\n";

  return withSystem.filter((entry) => !!entry).join(separator);
}

export default actions;
