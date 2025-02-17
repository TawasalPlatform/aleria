import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { new_calendar_event } from "@aleria/actions/src/calendar/new_calendar_event";
import { update_calendar_event } from "@aleria/actions/src/calendar/update_calendar_event";
import { list_files } from "@aleria/actions/src/dataroom/list_files";
// import { draft_email } from "@aleria/actions/src/draft_email";
import { change_voice_type } from "@aleria/actions/src/change_voice_type";
import { generate_area_chart } from "@aleria/actions/src/generate_area_chart";
import { generate_bar_chart } from "@aleria/actions/src/generate_bar_chart";
import { generate_bubble_chart } from "@aleria/actions/src/generate_bubble_chart";
import { generate_line_chart } from "@aleria/actions/src/generate_line_chart";
import { generate_pie_chart } from "@aleria/actions/src/generate_pie_chart";
import { generate_radarArea_chart } from "@aleria/actions/src/generate_radarArea_chart";
import { generate_sankey_chart } from "@aleria/actions/src/generate_sankey_chart";
import { generate_scatter_chart } from "@aleria/actions/src/generate_scatter_chart";
import { generate_waterfall_chart } from "@aleria/actions/src/generate_waterfall_chart";
import { getActionsRules } from "@aleria/actions/src/index";
import { load_url } from "@aleria/actions/src/load_url";
import { retrieve } from "@aleria/actions/src/retrieve";
import { retrieve_by_pages } from "@aleria/actions/src/retrieve_by_pages";
import { getSqlSources, sql_query } from "@aleria/actions/src/sql_query";
import { vision } from "@aleria/actions/src/vision";
import { getAppDocs, type StrippedDoc } from "@aleria/db";
import {
  parseHierarchy,
  transformToHierarchy,
} from "@aleria/web/app/(main)/dataroom/utils";

function getSystem(docs: StrippedDoc[], rootFolder: string | null | undefined) {
  const hierarchy = transformToHierarchy(docs);

  return `Instructions for dataroom app where you are operator:
  - You are integrated into app designed for working with files.
  - Your role is to assist users in efficiently managing their files and folders.
  - NEVER PROVIDE LINKS TO FILES IN YOUR RESPONSE IT IS SECURITY CONCERN.
  - Files download links are presenting in user's interface, you don't need to respond with them directly.

  - App is divided by directories containing files, you are located in one of them, so only files in this root directory are in your scope.
  - The root folder is \`${rootFolder}\`, use it when creating new folders, moving or copying files.

  - Here is all sources in this \`${rootFolder}\` hierarchy:
  ${JSON.stringify(parseHierarchy(hierarchy), null, 2)};`;
}

export async function getDataroomActionsPrompt(chatId: string) {
  const rules = getActionsRules();
  const docs = await getAppDocs(chatId);
  const rootFolder = docs.find(({ id }) => id === chatId);
  const system = getSystem(docs, rootFolder?.name);
  const oldSqlSources = getSqlSources(docs);

  const set = [
    system,
    rules,
    get_current_precise_time.definition,
    new_calendar_event.definition,
    update_calendar_event.definition,
    retrieve.definition,
    retrieve_by_pages.definition,
    sql_query.definition,
    oldSqlSources,
    list_files.definition,
    change_voice_type.definition,
    load_url.definition,
    vision.definition,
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
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
