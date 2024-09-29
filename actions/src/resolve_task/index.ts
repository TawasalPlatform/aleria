import { getActionsRules } from "@aleria/actions/src/index";
import { resolve_task } from "@aleria/actions/src/resolve_task/resolve_task";

export async function getResolveTaskActionsPrompt() {
  const rules = getActionsRules();

  const set = [resolve_task.definition, rules];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
