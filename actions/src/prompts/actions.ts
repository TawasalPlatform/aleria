import type { StrippedDoc } from "@aleria/db";
import * as actions from "../actions";

import { aleria } from "./system";

const {
  generate_image,
  retrieve,
  search,
  sql_query,
  generate_video,
  wolfram,
  // execute_code,
  // generate_chart,
  // send_email,
  load_url,
} = actions;

export const availableActions = [
  "generate_video",
  "search",
  "retrieve",
  "generate_image",
  "sql_query",
  "generate_chart",
  "load_url",
  "wolfram",
  "send_email",
  "execute_code",
  "summary",
];

export function getFewShots() {
  return Object.values(actions)
    .map((action) => (action as any)?.shots)
    .flat()
    .filter((action) => !!action);
}

const getRules = () => {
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

export function getActionsSystemPrompt(docs: StrippedDoc[]) {
  const rules = getRules();
  const retrievePrompt = retrieve.getPrompt(docs);
  const sqlPrompt = sql_query.getPrompt(docs);

  const set = [
    aleria,
    generate_image.prompt,
    search.prompt,
    generate_video.prompt,
    wolfram.prompt,
    // generate_chart.prompt,
    retrievePrompt,
    sqlPrompt,
    // execute_code.prompt,
    // send_email.prompt,
    load_url.prompt,
    // chartPrompt,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
