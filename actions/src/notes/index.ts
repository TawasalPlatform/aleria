import { generate_image } from "@aleria/actions/src/generate_image";
import { getActionsRules } from "@aleria/actions/src/index";
import { search } from "@aleria/actions/src/search";
import { change_voice_type } from "@aleria/actions/src/change_voice_type";

export async function getNotesActionPrompt(chatId: string) {
  const rules = getActionsRules();

  const set = [
    generate_image.definition,
    search.definition,
    change_voice_type.definition,
    rules,
  ];

  const separator = "\n\n";

  return set.filter((entry) => !!entry).join(separator);
}
