import { get_calendar_events } from "@aleria/actions/src/calendar/get_calendar_events";
import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/actions/src/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/actions/src/calendar/update_calendar_event";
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
import { draft_email } from "@aleria/actions/src/mail/draft_email";
import { change_voice_type } from "@aleria/actions/src/change_voice_type";
import { change_voice_lang } from "@aleria/actions/src/change_voice_lang";

import { load_url } from "@aleria/actions/src/load_url";
import { retrieve } from "@aleria/actions/src/retrieve";
import { search } from "@aleria/actions/src/search";
import { getSqlSources, sql_query } from "@aleria/actions/src/sql_query";
import { wolfram } from "@aleria/actions/src/wolfram";
import { workspace_completed } from "@aleria/actions/src/workspaces/workspace_completed";
import { getChatDocs } from "@aleria/db";

export async function getWorkspaceActionPrompt(chatId: string) {
  const rules = getActionsRules();
  const docs = await getChatDocs(chatId);
  const sqlSources = getSqlSources(docs);

  const set = [
    generate_image.definition,
    search.definition,
    wolfram.definition,
    list_files.definition,
    retrieve.definition,
    sql_query.definition,
    load_url.definition,
    draft_email.definition,
    get_current_precise_time.definition,
    change_voice_type.definition,
    change_voice_lang.definition,
    get_calendar_events.definition,
    new_calendar_event.definition,
    update_calendar_event.definition,
    workspace_completed.definition,
    generate_pie_chart.definition,
    generate_line_chart.definition,
    generate_bar_chart.definition,
    generate_area_chart.definition,
    generate_bubble_chart.definition,
    generate_radarArea_chart.definition,
    generate_sankey_chart.definition,
    generate_scatter_chart.definition,
    generate_waterfall_chart.definition,
    generate_radarArea_chart.definition,
    sqlSources,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
