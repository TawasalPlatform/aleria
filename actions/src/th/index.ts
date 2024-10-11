import { getActionsRules } from "@aleria/actions/src/index";
import { wolfram } from "@aleria/actions/src/wolfram";

export async function getThActionsPrompt() {
  const rules = getActionsRules();

  const set = [wolfram.definition, rules];
  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
