import { get_calendar_events } from "@aleria/actions/src/calendar/get_calendar_events";
import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/actions/src/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/actions/src/calendar/update_calendar_event";
import { change_voice_type } from "@aleria/actions/src/change_voice_type";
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
import { getActionsRules } from "@aleria/actions/src/index";
import { load_url } from "@aleria/actions/src/load_url";
import { draft_email } from "@aleria/actions/src/mail/draft_email";
import { retrieve } from "@aleria/actions/src/retrieve";
import { search } from "@aleria/actions/src/search";
import { getSqlSources, sql_query } from "@aleria/actions/src/sql_query";
import { wolfram } from "@aleria/actions/src/wolfram";
import { workflow_completed } from "@aleria/actions/src/workflows/workflow_completed";
import { getChatDocs, Plan, StrippedDoc } from "@aleria/db";
import {
  parseHierarchy,
  transformToHierarchy,
} from "@aleria/web/app/(main)/dataroom/utils";

function getSources(docs: StrippedDoc[]) {
  const hierarchy = transformToHierarchy(docs);

  return `- Here is all sources in this workflow:
  for sqltable kind of sources use strictly sql_query action, not retrieve
  - Never use retrieve for .csv files
  ${JSON.stringify(parseHierarchy(hierarchy), null, 2)};`;
}

export async function getWorkflowActionPrompt(chatId: string, plan: Plan) {
  const rules = getActionsRules();
  const docs = await getChatDocs(chatId);
  const oldSqlSources = getSqlSources(docs);
  const sources = getSources(docs);

  const set = [
    generate_image,
    search,
    wolfram,
    list_files,
    retrieve,
    sql_query,
    load_url,
    draft_email,
    get_current_precise_time,
    change_voice_type,
    get_calendar_events,
    new_calendar_event,
    update_calendar_event,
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
    generate_radarArea_chart,
  ];

  const filteredByPlan = set.map((action) => {
    if (action.plans?.includes(plan)) {
      return action.definition;
    }
  });
  const withSystem = [sources, rules, oldSqlSources, ...filteredByPlan];

  const separator = "\n\n";

  return withSystem.filter((entry) => !!entry).join(separator);
}
