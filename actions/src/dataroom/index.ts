import { get_current_precise_time } from "@aleria/actions/src/calendar/get_current_precise_time";
import { copy_file } from "@aleria/actions/src/dataroom/copy_file";
import { create_folder } from "@aleria/actions/src/dataroom/create_folder";
import { delete_file } from "@aleria/actions/src/dataroom/delete_file";
import { list_files } from "@aleria/actions/src/dataroom/list_files";
import { move_file } from "@aleria/actions/src/dataroom/move_file";
import { rename_file } from "@aleria/actions/src/dataroom/rename_file";
import { draft_email } from "@aleria/actions/src/draft_email";
import { generate_chart } from "@aleria/actions/src/generate_chart";
import { getActionsRules } from "@aleria/actions/src/index";
import { load_url } from "@aleria/actions/src/load_url";
import { retrieve } from "@aleria/actions/src/retrieve";
import { getSqlSources, sql_query } from "@aleria/actions/src/sql_query";
import { getAppDocs, type StrippedDoc } from "@aleria/db";
import {
  parseHierarchy,
  transformToHierarchy,
} from "@aleria/web/app/(main)/dataroom/utils";
import { format } from "date-fns";

const currentDate = format(new Date(), "MMMM yyyy");

export function getFileDescription({ name, kind, summary }: StrippedDoc) {
  if (kind === "sqltable") {
    return `\n – sql table \`aleria.${name}\`, schema: ${summary}`;
  }

  if (kind === "file") {
    return `\n – ${name}`;
  }

  return null;
}

function getSystem(
  docs: StrippedDoc[],
  rootFolder: string | null | undefined,
  chatId: string,
) {
  const withoutConnections = docs.filter(
    ({ kind }) => kind !== "sqlconnection" && kind !== "sqltable",
  );

  const hierarchy = transformToHierarchy(withoutConnections);

  return `Your rules are:
  Important App instructions:
  - NEVER PROVIDE LINKS TO FILES IN YOUR RESPONSE IT IS SECURITY CONCERN.
  - Files download links are presenting in user's interface, you don't need to respond with them directly.
  - You are integrated into app designed for working with files.
  - App is divided by directories containing files, you are located in one of them, so only files in this root directory are in your scope.
  - Your role is to assist users in efficiently managing their files and folders.
  - You have access to these files: ${withoutConnections.map(getFileDescription)}
  - The root folder is ${rootFolder}, use it when creating new folders, moving or copying files.
  - Here is docs hierarchy:
  ${JSON.stringify(parseHierarchy(hierarchy))};
  - If you are not sure what file to use in action - always ask user
  - Use these ids to access databases with sql_query action. If you're unsure about what connection id to use: ask user
  - Current date is ${currentDate}`;
}

export async function getDataroomActionsPrompt(chatId: string) {
  const rules = getActionsRules();
  const docs = await getAppDocs(chatId);
  const rootFolder = docs.find(({ id }) => id === chatId);
  const system = getSystem(docs, rootFolder?.name, chatId);
  const sqlSources = getSqlSources(docs);

  const set = [
    system,
    rules,
    get_current_precise_time.definition,
    retrieve.definition,
    sql_query.definition,
    draft_email.definition,
    sqlSources,
    delete_file.definition,
    list_files.definition,
    create_folder.definition,
    move_file.definition,
    copy_file.definition,
    rename_file.definition,
    load_url.definition,
    generate_chart.definition,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
