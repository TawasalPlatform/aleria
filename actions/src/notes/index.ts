import { change_voice_type } from "@aleria/actions/src/change_voice_type";
import { generate_image } from "@aleria/actions/src/generate_image";
import { getActionsRules } from "@aleria/actions/src/index";
import { search } from "@aleria/actions/src/search";
import { Plan } from "@aleria/db";

export async function getNotesActionPrompt(chatId: string, plan: Plan) {
  const rules = getActionsRules();

  const set = [generate_image, search, change_voice_type];

  const filteredByPlan = set.map((action) => {
    if (action.plans?.includes(plan)) {
      return action.definition;
    }
  });
  const withSystem = [rules, ...filteredByPlan];

  const separator = "\n\n";

  return withSystem.filter((entry) => !!entry).join(separator);
}
