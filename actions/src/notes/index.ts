import { generate_image } from "@aleria/actions/src/generate_image";
import { getActionsRules } from "@aleria/actions/src/index";
import { retrieve } from "@aleria/actions/src/retrieve";
import { search } from "@aleria/actions/src/search";

export async function getNotesActionPrompt(chatId: string) {
  const rules = getActionsRules();

  const set = [
    generate_image.definition,
    search.definition,
    retrieve.definition,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
