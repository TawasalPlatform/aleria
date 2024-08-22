import { getActionsRules } from "@aleria/actions/src/index";
import { retrieve } from "@aleria/actions/src/retrieve";
import { search } from "@aleria/actions/src/search";

export async function getBooksActionPrompt(chatId: string) {
  const rules = getActionsRules();

  const set = [
    search.definition,
    retrieve.definition,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}