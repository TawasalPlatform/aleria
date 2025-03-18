import { Plan } from "@aleria/db";
import { change_voice_type } from "@aleria/ws/src/actions/change_voice_type";
import { generate_image } from "@aleria/ws/src/actions/generate_image";
import { getActionsRules } from "@aleria/ws/src/actions/index";
import { search } from "@aleria/ws/src/actions/search";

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
