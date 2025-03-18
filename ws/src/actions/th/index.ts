import { getActionsRules } from "@aleria/ws/src/actions/index";
import { wolfram } from "@aleria/ws/src/actions/wolfram";

export async function getThActionsPrompt() {
  const rules = getActionsRules();

  const set = [wolfram.definition, rules];
  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
