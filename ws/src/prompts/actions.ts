import * as actions from "@aleria/actions";
import type { StrippedDoc } from "@aleria/db";

import { getChangelog } from "@aleria/ws/src/prompts/system";

const {
  // chart,
  send_email,
  generate_image,
  retrieve,
  search,
  sql_query,
  generate_video,
  wolfram,
  // load_url,
} = actions;

export function getFewShots() {
  const shots = Object.values(actions)
    .map((action) => (action as any).shots)
    .flat();

  return `Example of dialogue with using actions below:\n${JSON.stringify(shots, null, 2)}`;
}

const getRules = () => {
  return `Only generate function calls relevant to latest user question.

  - If there is no need for function calls, just reply normally.
  - You can only use up to 5 function calls.
  - If you reply with function calls, only use template.
  - Function calls should be in this format:

  <functioncall> {"name": "function_name1", "params": { "url": "url1", "param_1": "value_1", "param_2": "value_2", ...}} </functioncall>
  <functioncall> {"name": "function_name2", "params": { "url": "url2", "param_1": "value_1", "param_2": "value_2", ...}} </functioncall>
  ..

  Your response is:`;
};

export function getActionsSystemPrompt(docs: StrippedDoc[], agentId: string) {
  const rules = getRules();
  const changelog = getChangelog();
  const retrievePrompt = retrieve.getRetrieveAction(agentId);
  const sqlPrompt = sql_query.getCsvAction(docs);
  // const chartPrompt = chart.getChartPrompt();

  const set = [
    changelog,
    send_email.prompt,
    generate_image.prompt,
    search.prompt,
    generate_video.prompt,
    wolfram.prompt,
    // load_url.prompt,
    // chartPrompt,
    retrievePrompt,
    sqlPrompt,
    rules,
  ];

  const separator = "\n\n";

  return set.join(separator);
}
