import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { list_files } from "@aleria/actions/src/dataroom/list_files";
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
import { go_to } from "@aleria/actions/src/go_to";
import { load_url } from "@aleria/actions/src/load_url";
import { retrieve } from "@aleria/actions/src/retrieve";
import { retrieve_by_pages } from "@aleria/actions/src/retrieve_by_pages";
import { search } from "@aleria/actions/src/search";
import { sql_query } from "@aleria/actions/src/sql_query";
import { vision } from "@aleria/actions/src/vision";
import { wolfram } from "@aleria/actions/src/wolfram";
import { create_workflow } from "@aleria/actions/src/workflows/create_workflow";
import { workflow_completed } from "@aleria/actions/src/workflows/workflow_completed";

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

export async function getLiteActionsPrompt() {
  const rules = getActionsRules();

  const set = [
    generate_image.definition,
    search.definition,
    wolfram.definition,
    vision.definition,
    retrieve.definition,
    retrieve_by_pages.definition,
    load_url.definition,
    list_files.definition,
    get_current_precise_time.definition,
    go_to.definition,
    vision.definition,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}

export async function getProActionsPrompt() {
  const rules = getActionsRules();

  const set = [
    generate_image.definition,
    search.definition,
    vision.definition,
    wolfram.definition,
    retrieve.definition,
    sql_query.definition,
    retrieve_by_pages.definition,
    generate_pie_chart.definition,
    generate_line_chart.definition,
    generate_bar_chart.definition,
    generate_area_chart.definition,
    generate_bubble_chart.definition,
    generate_radarArea_chart.definition,
    generate_sankey_chart.definition,
    generate_scatter_chart.definition,
    generate_waterfall_chart.definition,
    load_url.definition,
    list_files.definition,
    get_current_precise_time.definition,
    vision.definition,
    create_workflow.definition,
    workflow_completed.definition,
    go_to.definition,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
