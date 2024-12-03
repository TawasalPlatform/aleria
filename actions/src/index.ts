import { get_calendar_events } from "@aleria/actions/src/calendar/get_calendar_events";
import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/actions/src/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/actions/src/calendar/update_calendar_event";
import { copy_file } from "@aleria/actions/src/dataroom/copy_file";
import { create_folder } from "@aleria/actions/src/dataroom/create_folder";
import { delete_file } from "@aleria/actions/src/dataroom/delete_file";
import { list_files } from "@aleria/actions/src/dataroom/list_files";
import { move_file } from "@aleria/actions/src/dataroom/move_file";
import { rename_file } from "@aleria/actions/src/dataroom/rename_file";
import { generate_area_chart } from "@aleria/actions/src/generate_area_chart";
import { generate_bar_chart } from "@aleria/actions/src/generate_bar_chart";
import { generate_bubble_chart } from "@aleria/actions/src/generate_bubble_chart";
import { generate_image } from "@aleria/actions/src/generate_image";
import { generate_line_chart } from "@aleria/actions/src/generate_line_chart";
import { generate_pie_chart } from "@aleria/actions/src/generate_pie_chart";
import { generate_radarArea_chart } from "@aleria/actions/src/generate_radarArea_chart";
import { generate_sankey_chart } from "@aleria/actions/src/generate_sankey_chart";
import { generate_scatter_chart } from "@aleria/actions/src/generate_scatter_chart";
import { generate_waterfall_chart } from "@aleria/actions/src/generate_waterfall_chart";
import { load_url } from "@aleria/actions/src/load_url";
import { draft_email } from "@aleria/actions/src/mail/draft_email";
import { get_emails } from "@aleria/actions/src/mail/get_emails";
import { send_email } from "@aleria/actions/src/mail/send_email";
import { retrieve } from "@aleria/actions/src/retrieve";
import { retrieve_by_pages } from "@aleria/actions/src/retrieve_by_pages";
import { search } from "@aleria/actions/src/search";
import { sql_query } from "@aleria/actions/src/sql_query";
import { start_recording } from "@aleria/actions/src/start_recording";
import { retrieve_answer_from_dataset } from "@aleria/actions/src/th/retrieve_answer_from_dataset";
import { vision } from "@aleria/actions/src/vision";
import { wolfram } from "@aleria/actions/src/wolfram";
import { create_workspace } from "@aleria/actions/src/workspaces/create_workspace";
import { workspace_completed } from "@aleria/actions/src/workspaces/workspace_completed";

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
  workspace_completed,
  generate_pie_chart,
  generate_line_chart,
  generate_bar_chart,
  generate_area_chart,
  generate_bubble_chart,
  generate_radarArea_chart,
  generate_sankey_chart,
  generate_scatter_chart,
  generate_waterfall_chart,
  get_emails,
  send_email,
  copy_file,
  create_folder,
  delete_file,
  move_file,
  rename_file,
  vision,
  create_workspace,
  retrieve_answer_from_dataset,
} as const;

export type Action = keyof typeof actions;

export const getActionsRules = () => {
  return `Only generate tool calls relevant to latest user question.

  !! REMEMBER: ACTIONS = FUNCTIONCALL = TOOL CALL
  !! FUNCTIONCALL IS SYNTAX, BUT ACTION IS THE NAME

  - If there is no need for tool calls, just reply normally.
  - You can only use up to 5 tool calls.
  - If you reply with tool calls, only use template.
  - Tool calls should be strictly in this format with valid JSON inside:

  For each function call, return a json object with function name and arguments within <tool_call></tool_call> XML tags:
  <tool_call>
  {"name": <function-name>, "params": <args-json-object>}
  </tool_call>

  You are provided with function signatures within <tools></tools> XML tags:`;
};

export async function getActionsSystemPrompt() {
  const rules = getActionsRules();

  const set = [
    rules,
    "<tools>",
    generate_image.definition,
    search.definition,
    wolfram.definition,
    draft_email.definition,
    // todo: release mail
    // get_emails.definition,
    generate_pie_chart.definition,
    generate_line_chart.definition,
    generate_bar_chart.definition,
    generate_area_chart.definition,
    generate_bubble_chart.definition,
    generate_radarArea_chart.definition,
    generate_sankey_chart.definition,
    generate_scatter_chart.definition,
    generate_waterfall_chart.definition,
    retrieve.definition,
    retrieve_by_pages.definition,
    load_url.definition,
    list_files.definition,
    get_current_precise_time.definition,
    get_calendar_events.definition,
    new_calendar_event.definition,
    update_calendar_event.definition,
    vision.definition,
    create_workspace.definition,
    "</tools>",
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}

export default actions;
